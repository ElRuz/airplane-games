// Plane Games as a real app: shows the same bundled web games and gives them one extra thing Safari cannot, a Bluetooth link between two devices.
import SwiftUI
import WebKit
import CoreBluetooth

@main struct PlaneGames: App {
    var body: some Scene { WindowGroup { Web().ignoresSafeArea().persistentSystemOverlays(.hidden).statusBarHidden().onAppear { UIApplication.shared.isIdleTimerDisabled = true } } }
}

struct Web: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Files(), forURLScheme: "plane")
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        let u = c.userContentController
        u.addUserScript(WKUserScript(source: "window.PlaneNative={version:1,post:m=>webkit.messageHandlers.link.postMessage(m)};Object.defineProperty(navigator,'standalone',{value:true})", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        u.add(Bridge.shared, name: "link")
        let v = WKWebView(frame: .zero, configuration: c)
        v.scrollView.contentInsetAdjustmentBehavior = .never
        v.scrollView.bounces = false
        v.isOpaque = false; v.backgroundColor = .black
        v.navigationDelegate = Bridge.shared
        Bridge.shared.web = v
        v.load(URLRequest(url: URL(string: "plane://app/" + (UserDefaults.standard.string(forKey: "open") ?? "index.html"))!))
        return v
    }
    func updateUIView(_ v: WKWebView, context: Context) {}
}

/// Serves the web app out of the app itself, so nothing ever needs a network.
final class Files: NSObject, WKURLSchemeHandler {
    let root = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL
    let types = ["html": "text/html", "js": "text/javascript", "mjs": "text/javascript", "css": "text/css", "json": "application/json", "webmanifest": "application/manifest+json", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "svg": "image/svg+xml", "woff2": "font/woff2", "wasm": "application/wasm", "mp3": "audio/mpeg", "m4a": "audio/mp4", "txt": "text/plain"]
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        guard let url = t.request.url else { return }
        var f = root.appendingPathComponent(url.path).standardizedFileURL, dir: ObjCBool = false
        if FileManager.default.fileExists(atPath: f.path, isDirectory: &dir), dir.boolValue { f.appendPathComponent("index.html") }
        let ok = f.path.hasPrefix(root.path + "/"), data = ok ? try? Data(contentsOf: f) : nil
        let type = types[f.pathExtension.lowercased()] ?? "application/octet-stream"
        let text = type.hasPrefix("text") || type.contains("json")
        let head = ["Content-Type": text ? type + "; charset=utf-8" : type, "Content-Length": String(data?.count ?? 0), "Access-Control-Allow-Origin": "*", "Cache-Control": "no-cache"]
        t.didReceive(HTTPURLResponse(url: url, statusCode: data == nil ? 404 : 200, httpVersion: "HTTP/1.1", headerFields: head)!)
        t.didReceive(data ?? Data()); t.didFinish()
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
}

/// JavaScript <-> Bluetooth. JS posts {op:"host"|"join"|"send"|"stop", data}; the page gets PlaneNative.on(event, data).
final class Bridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
    static let shared = Bridge()
    weak var web: WKWebView?
    let link = Link()
    override init() { super.init(); link.tell = { [weak self] e, d in self?.emit(e, d) } }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let b = m.body as? [String: Any], let op = b["op"] as? String else { return }
        switch op {
        case "host": link.start(host: true)
        case "join": link.start(host: false)
        case "send": if let s = b["data"] as? String { link.send(Data(s.utf8)) }
        case "state": emit("state", link.state)
        default: link.stop()
        }
    }
    func emit(_ e: String, _ d: String) {
        DispatchQueue.main.async { self.web?.callAsyncJavaScript("window.PlaneNative&&PlaneNative.on&&PlaneNative.on(e,d)", arguments: ["e": e, "d": d], in: nil, in: .page) { _ in } }
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }
}

/// One device waits (peripheral), the other looks for it (central). They then talk over an L2CAP channel, a plain two-way Bluetooth pipe.
/// Every message is sent as a 4-byte length followed by the bytes. After a break both sides go back to waiting and looking by themselves.
final class Link: NSObject, CBPeripheralManagerDelegate, CBCentralManagerDelegate, CBPeripheralDelegate, StreamDelegate {
    static let service = CBUUID(string: "7A1C0001-5E0B-4B57-9D43-504C414E4547"), psmID = CBUUID(string: "7A1C0002-5E0B-4B57-9D43-504C414E4547")
    var tell: (String, String) -> Void = { _, _ in }
    private(set) var state = "off" { didSet { if state != oldValue { tell("state", state) } } }
    private var host = false, on = false, pm: CBPeripheralManager?, cm: CBCentralManager?, peer: CBPeripheral?, chan: CBL2CAPChannel?, psm: CBL2CAPPSM = 0
    private var inbox = Data(), outbox = Data()

    func start(host h: Bool) {
        if on && h == host { if state == "linked" { tell("state", state) }; return }
        stop(); on = true; host = h; state = "looking"
        if h { pm = CBPeripheralManager(delegate: self, queue: .main) } else { cm = CBCentralManager(delegate: self, queue: .main) }
    }
    func stop() {
        on = false; drop(); if let p = peer { cm?.cancelPeripheralConnection(p) }
        pm?.stopAdvertising(); pm?.removeAllServices(); if psm != 0 { pm?.unpublishL2CAPChannel(psm) }; cm?.stopScan(); pm = nil; cm = nil; peer = nil; psm = 0; state = "off"
    }
    private func drop() {
        for s in [chan?.inputStream, chan?.outputStream] as [Stream?] { s?.delegate = nil; s?.close(); s?.remove(from: .main, forMode: .common) }
        chan = nil; inbox = Data(); outbox = Data()
    }
    private func lost() { guard on else { return }; drop(); state = "looking"; if host { advertise() } else { if let p = peer { cm?.cancelPeripheralConnection(p) }; peer = nil; scan() } }
    private func radio(_ s: CBManagerState) { switch s { case .poweredOff: drop(); state = "bluetooth-off"; case .unauthorized: state = "not-allowed"; case .unsupported: state = "unsupported"; default: break } }

    // the waiting side
    func peripheralManagerDidUpdateState(_ p: CBPeripheralManager) { if p.state == .poweredOn { state = "looking"; p.publishL2CAPChannel(withEncryption: false) } else { radio(p.state) } }
    func peripheralManager(_ p: CBPeripheralManager, didPublishL2CAPChannel id: CBL2CAPPSM, error: Error?) {
        guard error == nil else { state = "error"; return }
        psm = id; let s = CBMutableService(type: Link.service, primary: true)
        s.characteristics = [CBMutableCharacteristic(type: Link.psmID, properties: .read, value: withUnsafeBytes(of: id.littleEndian) { Data($0) }, permissions: .readable)]
        p.removeAllServices(); p.add(s)
    }
    func peripheralManager(_ p: CBPeripheralManager, didAdd s: CBService, error: Error?) { advertise() }
    private func advertise() { guard let p = pm, p.state == .poweredOn, !p.isAdvertising else { return }; p.startAdvertising([CBAdvertisementDataServiceUUIDsKey: [Link.service]]) }
    func peripheralManager(_ p: CBPeripheralManager, didOpen c: CBL2CAPChannel?, error: Error?) { if let c { p.stopAdvertising(); open(c) } }

    // the looking side
    func centralManagerDidUpdateState(_ c: CBCentralManager) { if c.state == .poweredOn { state = "looking"; scan() } else { radio(c.state) } }
    private func scan() { if let c = cm, c.state == .poweredOn { c.scanForPeripherals(withServices: [Link.service]) } }
    func centralManager(_ c: CBCentralManager, didDiscover p: CBPeripheral, advertisementData: [String: Any], rssi: NSNumber) { guard peer == nil else { return }; peer = p; p.delegate = self; c.stopScan(); c.connect(p) }
    func centralManager(_ c: CBCentralManager, didConnect p: CBPeripheral) { p.discoverServices([Link.service]) }
    func centralManager(_ c: CBCentralManager, didFailToConnect p: CBPeripheral, error: Error?) { lost() }
    func centralManager(_ c: CBCentralManager, didDisconnectPeripheral p: CBPeripheral, error: Error?) { if on { drop(); peer = nil; state = "looking"; scan() } }
    func peripheral(_ p: CBPeripheral, didDiscoverServices error: Error?) { guard let s = p.services?.first(where: { $0.uuid == Link.service }) else { return lost() }; p.discoverCharacteristics([Link.psmID], for: s) }
    func peripheral(_ p: CBPeripheral, didDiscoverCharacteristicsFor s: CBService, error: Error?) { guard let c = s.characteristics?.first else { return lost() }; p.readValue(for: c) }
    func peripheral(_ p: CBPeripheral, didUpdateValueFor c: CBCharacteristic, error: Error?) { guard let v = c.value, v.count >= 2 else { return lost() }; p.openL2CAPChannel(CBL2CAPPSM(v[v.startIndex]) | CBL2CAPPSM(v[v.startIndex + 1]) << 8) }
    func peripheral(_ p: CBPeripheral, didOpen c: CBL2CAPChannel?, error: Error?) { if let c { open(c) } else { lost() } }
    func peripheral(_ p: CBPeripheral, didModifyServices s: [CBService]) { lost() }

    // the pipe
    private func open(_ c: CBL2CAPChannel) {
        drop(); chan = c
        for s in [c.inputStream, c.outputStream] as [Stream?] { s?.delegate = self; s?.schedule(in: .main, forMode: .common); s?.open() }
        state = "linked"
    }
    func send(_ d: Data) { guard chan != nil else { return }; withUnsafeBytes(of: UInt32(d.count).bigEndian) { outbox.append(contentsOf: $0) }; outbox.append(d); flush() }
    private func flush() {
        guard let o = chan?.outputStream else { return }
        while !outbox.isEmpty, o.hasSpaceAvailable {
            let n = outbox.withUnsafeBytes { o.write($0.bindMemory(to: UInt8.self).baseAddress!, maxLength: min($0.count, 4096)) }
            if n <= 0 { break }; outbox = Data(outbox.dropFirst(n))
        }
    }
    func stream(_ s: Stream, handle e: Stream.Event) {
        if e.contains(.hasSpaceAvailable) { flush() }
        if e.contains(.hasBytesAvailable), let i = chan?.inputStream {
            var b = [UInt8](repeating: 0, count: 4096)
            while i.hasBytesAvailable { let n = i.read(&b, maxLength: b.count); if n <= 0 { break }; inbox.append(contentsOf: b[0..<n]) }
            while inbox.count >= 4 {
                let n = inbox.prefix(4).reduce(0) { $0 << 8 | Int($1) }
                if n > 4_000_000 { return lost() }
                if inbox.count < 4 + n { break }
                let m = Data(inbox.dropFirst(4).prefix(n)); inbox = Data(inbox.dropFirst(4 + n)); tell("msg", String(decoding: m, as: UTF8.self))
            }
        }
        if e.contains(.endEncountered) || e.contains(.errorOccurred) { lost() }
    }
}
