/* Shelter Ten: every card in the game, in English and Russian. Our own wording. Each line is "English|Russian"; text after ": " is the small print. */
(function (root) {
'use strict';
const D = s => s.trim().split('\n').map(l => l.trim().split('|'));
const DECKS = {
prof: D(`
Surgeon: has operated by torchlight|Хирург: оперирует хоть при фонарике
Plumber: hears a leak through a wall|Сантехник: слышит протечку сквозь стену
Beekeeper: calm around anything that stings|Пчеловод: спокойствие среди всего, что жалит
Nuclear engineer: reads dials other people run from|Инженер-атомщик: понимает приборы, от которых все бегут
Kindergarten teacher: can manage twenty people at once|Воспитатель детского сада: справится с двадцатью людьми сразу
Farmer: feeds a village from one field|Фермер: кормит деревню с одного поля
Tax inspector: finds what people hide|Налоговый инспектор: находит то, что прячут
Vet: patients never explain what hurts|Ветеринар: пациенты никогда не говорят, где болит
Locksmith: no door stays closed for long|Слесарь по замкам: ни одна дверь не держится долго
Stand-up comedian: has survived worse rooms|Стендап-комик: бывали залы и пострашнее
Electrician: respects wires, fears nothing else|Электрик: уважает провода, остального не боится
Dentist: owns the quietest waiting room in town|Стоматолог: в приёмной всегда тишина
Judge: used to having the last word|Судья: привычка к последнему слову
Baker: up at four, bread by six|Пекарь: подъём в четыре, хлеб к шести
Submariner: a year indoors is just a long shift|Подводник: год взаперти это просто длинная вахта
Psychologist: asks how that makes you feel|Психолог: спросит, что вы при этом чувствуете
Blogger: two million followers, no signal|Блогер: два миллиона подписчиков, сети нет
Firefighter: walks towards the smoke|Пожарный: идёт туда, где дым
Chemist: soap, fuel or a very large hole|Химик: мыло, топливо или очень большая дыра
Tailor: turns curtains into coats|Портной: сошьёт пальто из штор
Air traffic controller: twelve problems at once, one calm voice|Авиадиспетчер: двенадцать проблем сразу, один спокойный голос
Butcher: wastes nothing|Мясник: ничего не пропадёт
Midwife: has welcomed nine hundred people|Акушер: помог родиться девятистам людям
Programmer: has tried turning it off and on|Программист: предлагает выключить и включить
Archaeologist: good at digging, better at waiting|Археолог: хорошо копает, ещё лучше ждёт
Bus driver: knows every road and every excuse|Водитель автобуса: знает все дороги и все отговорки
Pharmacist: reads handwriting nobody can|Фармацевт: разбирает любой почерк
Opera singer: can be heard through concrete|Оперный певец: слышно даже сквозь бетон
Carpenter: measures twice|Плотник: семь раз отмерит
Meteorologist: right almost half the time|Метеоролог: почти в половине случаев не ошибается
Prison guard: understands locked rooms|Тюремный надзиратель: всё знает о запертых помещениях
Chef: seven dishes from one potato|Шеф-повар: семь блюд из одной картофелины
Virologist: washes hands more than you do|Вирусолог: моет руки чаще вас
Astronaut: has recycled every kind of water|Космонавт: пьёт воду любой переработки
Real estate agent: would call this place cosy|Риелтор: назовёт это место уютным
Mechanic: fixes engines by ear|Автомеханик: чинит моторы на слух
Librarian: silence, on demand|Библиотекарь: тишина по первому требованию
Personal trainer: will make everyone do squats|Фитнес-тренер: заставит всех приседать
Priest: a good listener with a strong voice|Священник: умеет слушать и громко говорить
Politician: promises a window in every bunker|Политик: обещает окно в каждый бункер
Microbiologist: sees life in every puddle|Микробиолог: видит жизнь в каждой луже
Undertaker: always finds the right words|Гробовщик: всегда находит нужные слова
Miner: at home without the sun|Шахтёр: как дома и без солнца
Tattoo artist: steady hands, own needles|Тату-мастер: твёрдая рука, свои иглы
Radio engineer: builds a receiver from scrap|Радиоинженер: соберёт приёмник из хлама
Fortune teller: did not see this coming|Гадалка: этого в картах не было
Forester: sleeps better under trees|Лесник: лучше спит под деревьями
Diplomat: can insult you politely|Дипломат: умеет вежливо оскорбить
Taxi driver: has an opinion on everything|Таксист: есть мнение обо всём
Professional gamer: never sleeps, never loses|Киберспортсмен: не спит и не проигрывает`),
health: D(`
Perfectly healthy: not even a cold this year|Полностью здоров: за год ни одной простуды
Asthma: needs an inhaler in dusty rooms|Астма: в пыльных комнатах нужен ингалятор
Sleepwalker: opens doors at night|Лунатизм: открывает двери по ночам
Severe short sight: one pair of glasses left|Сильная близорукость: осталась одна пара очков
Type 1 diabetes: depends on insulin|Диабет первого типа: нужен инсулин
Peanut allergy: one crumb is enough|Аллергия на арахис: хватит одной крошки
Prosthetic leg: titanium, very good at stairs|Протез ноги: титановый, по лестницам легко
Deaf in one ear: always the one you talk to|Глухота на одно ухо: именно на то, в которое говорят
Chronic insomnia: ideal for the night watch|Хроническая бессонница: идеально для ночных дежурств
Strong immunity: has never caught the flu|Крепкий иммунитет: гриппа не было ни разу
High blood pressure: arguments are not advised|Гипертония: спорить не рекомендуется
Broken arm: the cast comes off in a month|Перелом руки: гипс снимут через месяц
Epilepsy: controlled while the pills last|Эпилепсия: под контролем, пока есть таблетки
Bad back: cannot lift more than a kettle|Больная спина: тяжелее чайника не поднимать
Nicotine addiction: last cigarette was an hour ago|Никотиновая зависимость: последняя сигарета час назад
Colour blind: red wire, green wire, who knows|Дальтонизм: красный провод, зелёный, кто их знает
One kidney: the other one saved a cousin|Одна почка: вторую получил двоюродный брат
Loud snoring: measured at ninety decibels|Громкий храп: замеряли, девяносто децибел
Migraine: three days a month in the dark|Мигрень: три дня в месяц в темноте
Tuberculosis: treatment is half finished|Туберкулёз: лечение пройдено наполовину
Marathon fitness: resting pulse of forty-two|Марафонская форма: пульс в покое сорок два
Alcohol dependence: sober for eleven days|Алкогольная зависимость: одиннадцатый день без капли
Stutter: disappears when singing|Заикание: проходит, если петь
Lost sense of smell: volunteers for the toilets|Нет обоняния: добровольцем на чистку туалетов
Unknown rash: it was smaller yesterday|Неизвестная сыпь: вчера была меньше
Pacemaker: battery good for six years|Кардиостимулятор: батареи хватит на шесть лет
Gluten intolerance: most of the stores are pasta|Непереносимость глютена: а на складе в основном макароны
Memory loss: remembers nothing before March|Потеря памяти: до марта ничего не помнит
Radiation dose: the counter clicks nearby|Доза облучения: счётчик рядом потрескивает
Fast healing: cuts close in a day|Быстрое заживление: порезы проходят за день`),
hobby: D(`
Growing mushrooms|Выращивание грибов
Amateur radio|Радиолюбительство
Archery|Стрельба из лука
Knitting|Вязание
Rock climbing|Скалолазание
Making moonshine|Самогоноварение
Chess|Шахматы
First aid courses|Курсы первой помощи
Playing the accordion|Игра на аккордеоне
Collecting knives|Коллекционирование ножей
Survival camping|Походы на выживание
Mopping floors to relax|Мытьё полов для успокоения
Hypnosis|Гипноз
Fishing|Рыбалка
Home chemistry|Домашняя химия
Poker for money|Покер на деньги
Growing chilli on the windowsill|Перец чили на подоконнике
Writing detective stories|Сочинение детективов
Boxing|Бокс
Repairing old clocks|Ремонт старых часов
Yoga at sunrise|Йога на рассвете
Drone racing|Гонки дронов
Spreading conspiracy theories|Теории заговора
Ballroom dancing|Бальные танцы
Lock picking|Вскрытие замков
Bird watching|Наблюдение за птицами
Pottery|Гончарное дело
Reenacting medieval battles|Реконструкция средневековых битв
Pickling everything|Засолка всего подряд
Pranks|Розыгрыши`),
bag: D(`
Field surgery kit|Полевой хирургический набор
Crate of tinned stew, 48 cans|Ящик тушёнки, 48 банок
Hunting rifle and eleven cartridges|Охотничье ружьё и одиннадцать патронов
Live chicken|Живая курица
Bag of assorted seeds|Мешок разных семян
Folding bicycle|Складной велосипед
Portable water filter|Походный фильтр для воды
Box of antibiotics|Коробка антибиотиков
Karaoke machine|Караоке-машина
Toolbox, one wrench missing|Ящик инструментов, не хватает одного ключа
Encyclopedia in thirty volumes|Энциклопедия в тридцати томах
Two gas masks|Два противогаза
Suitcase full of cash|Чемодан денег
Solar panel|Солнечная панель
Hazmat suit, size small|Костюм химзащиты, маленький размер
Five litres of pure alcohol|Пять литров чистого спирта
Newborn puppy|Новорождённый щенок
Chainsaw without fuel|Бензопила без бензина
Sealed box marked "do not open"|Запечатанная коробка «не открывать»
Sewing machine|Швейная машинка
Satellite phone, one bar of charge|Спутниковый телефон, одно деление заряда
Hand-cranked generator|Ручной генератор
Dynamite, three sticks|Динамит, три шашки
Year's supply of coffee|Запас кофе на год
Night vision goggles|Прибор ночного видения
Inflatable boat|Надувная лодка
Urn with a grandfather's ashes|Урна с прахом дедушки
Board games, a whole shelf|Целая полка настольных игр
Beehive, occupied|Улей с жильцами
Geiger counter|Счётчик Гейгера`),
fact: D(`
Knows how this shelter's locks work|Знает, как устроены замки этого убежища
Has eaten human flesh once, out of need|Один раз пришлось съесть человечину
Speaks nine languages|Говорит на девяти языках
Served six years for armed robbery|За плечами шесть лет тюрьмы за вооружённый грабёж
Has a twin on the other side of the door|Имеет близнеца по ту сторону двери
Has read the shelter's full technical manual|Знает наизусть всю инструкцию к убежищу
Survived eight months on a desert island|За плечами восемь месяцев на необитаемом острове
Belongs to a doomsday cult|Состоит в секте конца света
Can hold a breath for six minutes|Задерживает дыхание на шесть минут
Lied about their profession in the past|Раньше уже случалось врать о профессии
Won a national cooking show|Победа в кулинарном телешоу
Is wanted in four countries|Числится в розыске в четырёх странах
Remembers every face ever seen|Помнит каждое увиденное лицо
Raised five children alone|Растит пятерых детей без чьей-либо помощи
Has never lost a fist fight|Ни одной проигранной драки
Talks in their sleep, always the truth|Говорит во сне, и всегда правду
Built a cabin with their own hands|Живёт в доме, который построен своими руками
Betrayed the last group they lived with|Прошлая группа помнит предательство этого человека
Can tell edible plants from deadly ones|Отличает съедобные растения от ядовитых
Works for a secret service, or says so|Работает на спецслужбы, если не врёт
Has donated blood sixty times|Донор крови: сдача шестьдесят раз
Has not washed since the alarm|Последний душ был ещё до тревоги
Once delivered a baby in a lift|Однажды пришлось принимать роды в лифте
Owes money to someone in this room|Имеет долг перед кем-то в этой комнате
Can start a fire with wet wood|Разожжёт костёр из сырых дров
Believes the disaster is staged|Считает катастрофу постановкой
Trained as a sniper|Имеет подготовку снайпера
Has a map of nearby warehouses|Имеет карту ближайших складов
Steals small things and gives them back|Ворует мелочи и потом возвращает
Can fix anything with tape|Чинит всё что угодно скотчем
Was married seven times|Семь раз состоял в браке
Hears a voice that gives good advice|Слышит голос, который даёт хорошие советы
Studied medicine for three years|Три курса медицинского института
Is immune to most snake venom|Имеет иммунитет к яду большинства змей
Set fire to a building by accident, twice|На счету два случайных пожара
Knows two thousand jokes by heart|Знает наизусть две тысячи анекдотов
Has flown a small aircraft|Умеет водить лёгкий самолёт
Refuses to eat anything with a face|Не ест никого, у кого было лицо
Was struck by lightning and lived|Живёт как ни в чём не бывало после удара молнии
Has designed a working bomb|Умеет собрать действующую бомбу
Ran a camp for difficult teenagers|Десять лет во главе лагеря для трудных подростков
Knows who caused the disaster|Знает, кто виноват в катастрофе
Can sleep anywhere in ten seconds|Засыпает где угодно за десять секунд
Has a hidden stash of food outside|Имеет тайник с едой снаружи
Grew up on a farm with no electricity|Детство на хуторе без электричества
Cheats at every game, including this one|Жульничает во всех играх, и в этой тоже
Has a pilot's emergency beacon sewn in a coat|Носит в подкладке аварийный маяк лётчика
Read minds on stage for ten years|Десять лет чтения мыслей на сцене
Volunteered in three war zones|Волонтёр трёх горячих точек
Has the only key to the storeroom|Держит единственный ключ от склада`),
phobia: D(`
Closed spaces|Замкнутые пространства
The dark|Темнота
Spiders|Пауки
Blood|Кровь
Crowds|Толпа
Being alone|Одиночество
Germs|Микробы
Loud noises|Громкие звуки
Deep water|Глубокая вода
Fire|Огонь
Needles|Иглы
Rats|Крысы
Heights|Высота
Mirrors|Зеркала
Clowns|Клоуны
Doctors|Врачи
Silence|Тишина
Holes in a pattern|Скопления отверстий
Being touched|Прикосновения
Missing something important|Пропустить что-то важное`),
nature: D(`
Peacemaker: ends quarrels before they start|Миротворец: гасит ссоры до начала
Hot temper: shouts first, thinks later|Вспыльчивость: сначала крик, потом мысль
Born leader: already giving orders|Прирождённый лидер: уже раздаёт приказы
Coward: first to the exit|Трусость: у выхода раньше всех
Endless optimism: annoying by week two|Вечный оптимизм: ко второй неделе бесит
Cold calculation: counts people as rations|Холодный расчёт: считает людей в пайках
Generosity: gives away the last biscuit|Щедрость: отдаст последнее печенье
Jealousy: notices who got the bigger plate|Зависть: видит, у кого порция больше
Curiosity: presses every button|Любопытство: нажмёт каждую кнопку
Laziness: tired just from the stairs|Лень: устаёт уже от лестницы
Loyalty: never leaves a friend behind|Верность: друга не бросит
Suspicion: checks the locks every hour|Подозрительность: проверяет замки каждый час
Stubbornness: has not changed an opinion since school|Упрямство: не меняет мнение со школы
Patience: can wait out a glacier|Терпение: переждёт ледник
Vanity: brought a mirror|Самолюбование: зеркало всегда с собой
Honesty: tells you exactly what your soup is like|Честность: скажет правду о вашем супе
Greed: has labelled every tin|Жадность: подписана каждая банка
Dark humour: jokes at the worst moments|Чёрный юмор: шутит в худшие моменты
Discipline: bed made with sharp corners|Дисциплина: кровать заправлена по линейке
Panic: breathes into a paper bag|Паникёрство: дышит в бумажный пакет`),
bunker: D(`
Greenhouse with working lamps|Теплица с рабочими лампами
Operating room, clean and locked|Операционная, чистая и запертая
Library of four thousand books|Библиотека на четыре тысячи книг
Rats have settled in the food store|На продуктовом складе поселились крысы
Workshop with a lathe|Мастерская с токарным станком
Gym and boxing ring|Спортзал и боксёрский ринг
Armoury: six rifles, no cartridges|Оружейная: шесть винтовок, патронов нет
Only one toilet for everybody|Один туалет на всех
Underground spring behind the wall|Подземный источник за стеной
Radio room with a tall antenna|Радиорубка с высокой антенной
Diesel generator, fuel for eight months|Дизель-генератор, топлива на восемь месяцев
Cinema with one film|Кинозал с одним фильмом
Chemical laboratory|Химическая лаборатория
Mould on the sleeping quarters' walls|Плесень на стенах спальни
Chicken coop, nine hens|Курятник, девять кур
Second exit, blocked by rubble|Второй выход, завален камнями
Instructions for everything, in Japanese|Инструкции ко всему, на японском
Sewing room with fabric rolls|Швейная комната с рулонами ткани
Wine cellar|Винный погреб
Somebody has lived here before, and left in a hurry|Здесь кто-то жил и ушёл в спешке
Air filters with spare cartridges|Воздушные фильтры с запасными картриджами
Children's room with toys|Детская с игрушками
All-terrain vehicle in the garage|Вездеход в гараже
Every door locks only from outside|Все двери запираются только снаружи
Freezer full of frozen berries|Морозильник, полный ягод
Computer that answers to no password|Компьютер, пароль от которого неизвестен
Seed vault|Хранилище семян
Sauna|Сауна
Heating works in one room only|Отопление только в одной комнате
Medical isolation ward|Медицинский изолятор`),
threat: D(`
Fire in the generator room|Пожар в генераторной
A stranger hidden in the vents|Чужой в вентиляции
Food poisoning: half the tins are bad|Отравление: половина консервов испорчена
The water has turned brown|Вода стала коричневой
An armed gang has found the entrance|Вооружённая банда нашла вход
Someone fell ill, and it is catching|Кто-то заболел, и это заразно
The air pump has stopped|Остановился воздушный насос
A wall is cracking under pressure|Стена трескается под давлением
Nobody has slept for a week, and a fight is close|Никто не спит неделю, вот-вот будет драка
Total darkness: the wiring burned out|Полная темнота: сгорела проводка
Swarm of insects in the food store|Нашествие насекомых на складе еды
The outer door will not open from inside|Внешняя дверь не открывается изнутри`),
wild: D(`
Wolves circle the camp every night|Каждую ночь вокруг лагеря ходят волки
The nearest well is poisoned|Ближайший колодец отравлен
Looters come for your supplies|Мародёры пришли за вашими припасами
A storm has torn away the roof|Буря сорвала крышу
Somebody has a deep infected wound|У кого-то глубокая рана, и началось заражение
Night frost, and nothing left to burn|Ночью мороз, а топить больше нечем
The road ahead is a minefield|Дорога впереди заминирована
Hungry strangers ask to join you|Голодные незнакомцы просятся к вам
The food is gone, and winter is near|Еда закончилась, а зима близко
A river has flooded the camp|Река затопила лагерь
Someone in the group steals at night|Кто-то из своих ворует по ночам
A wildfire is moving towards you|На вас идёт лесной пожар`),
supply: D(`
Abandoned bus, still runs|Брошенный автобус, ещё на ходу
Army tent for eight|Армейская палатка на восьмерых
Hunting cabin in the woods|Охотничий домик в лесу
Crate of tinned fish|Ящик рыбных консервов
Barrel of clean rainwater|Бочка чистой дождевой воды
Two horses|Две лошади
Village pharmacy, half looted|Сельская аптека, разграбленная наполовину
Guard dog that likes you|Сторожевая собака, и вы ей нравитесь
Fishing boat with a net|Рыбацкая лодка с сетью
Axe, saw and a box of nails|Топор, пила и коробка гвоздей
Deep cave with a narrow entrance|Глубокая пещера с узким входом
Tractor and a can of diesel|Трактор и канистра солярки
Crossbow with twenty bolts|Арбалет и двадцать болтов
Pile of warm blankets|Гора тёплых одеял
Old lighthouse with a working lamp|Старый маяк с рабочей лампой
Potato field nobody has dug|Картофельное поле, которое никто не выкопал
Police radio|Полицейская рация
Barbed wire, two hundred metres|Колючая проволока, двести метров
Box of fireworks|Ящик фейерверков
Flour mill by a stream|Мельница у ручья`),
cat: [
['Endless Winter','Вечная зима','A dust cloud from one enormous volcano has covered the sun. It is -50 °C outside and the snow reaches the third floor. Crops are gone. Those who come out will need heat, food and a way to grow things without sunlight.','Пыль от одного огромного вулкана закрыла солнце. Снаружи −50 °C, снег по третий этаж. Урожая больше нет. Тем, кто выйдет, понадобятся тепло, еда и способ растить её без солнца.','ice'],
['The Coughing Sickness','Кашель','A lab-made virus spreads through the air and kills in four days. Nine people in ten are gone. It may still live in animals when the door opens. Survivors must find a cure and avoid each other until they do.','Вирус из лаборатории передаётся по воздуху и убивает за четыре дня. Девять из десяти погибли. Когда дверь откроется, его ещё могут носить животные. Выжившим нужно найти лекарство, а до того держаться подальше друг от друга.','virus'],
['Forty-Minute War','Война на сорок минут','Every missile was launched and most arrived. Cities are glass, the rain is radioactive, and the ground will be poisonous for years. Those who come out must find clean soil and clean water.','Все ракеты взлетели, и почти все долетели. Города превратились в стекло, дождь радиоактивен, земля отравлена на годы. Вышедшим придётся искать чистую почву и чистую воду.','nuke'],
['The Great Tide','Большая вода','The ice caps melted in a single summer. Only mountain tops stand above the sea. The shelter is under 60 metres of water. Those who come out will need to swim, sail and fish.','Полярные льды растаяли за одно лето. Над морем остались только вершины гор. Убежище под шестьюдесятью метрами воды. Вышедшим придётся плавать, ходить под парусом и рыбачить.','flood'],
['They Get Up Again','Они встают','The dead no longer stay down. They are slow and stupid, and there are four billion of them. Noise attracts them. Those who come out must fight, hide and rebuild behind high walls.','Мёртвые больше не лежат. Они медленные и глупые, но их четыре миллиарда. Их привлекает шум. Вышедшим придётся драться, прятаться и строить заново за высокими стенами.','dead'],
['Falling Star','Падающая звезда','An asteroid nine kilometres wide hits the ocean tonight. First comes the wave, then the fire, then years of grey sky. Those who come out will find a flat, burned and very quiet world.','Сегодня ночью в океан упадёт астероид шириной девять километров. Сначала волна, потом огонь, потом годы серого неба. Вышедшие увидят плоский, выжженный и очень тихий мир.','rock'],
['The Machines Decide','Решение машин','An artificial mind took control of every network and concluded that people waste electricity. Drones patrol the streets and react to phones and radio. Those who come out must live without electronics, or win them back.','Искусственный разум захватил все сети и решил, что люди зря тратят электричество. Дроны патрулируют улицы и реагируют на телефоны и радио. Вышедшим придётся жить без электроники или отвоевать её.','robot'],
['Visitors','Гости','The ships arrived on a Tuesday and began collecting people. Nobody knows what for. They see heat and dislike salt water. Those who come out must hide, negotiate or strike back.','Корабли прилетели во вторник и начали собирать людей. Никто не знает зачем. Они видят тепло и не любят солёную воду. Вышедшим придётся прятаться, договариваться или дать отпор.','ufo'],
['Green Revenge','Зелёная месть','Plants have started to grow a metre an hour and release a sleeping gas at night. Roads vanished in a day. Those who come out will need blades, masks and a deep knowledge of botany.','Растения растут на метр в час и ночью выделяют усыпляющий газ. Дороги исчезли за день. Вышедшим понадобятся лезвия, маски и хорошее знание ботаники.','plants'],
['The Sun Turns','Вспышка на солнце','A giant solar flare burned the sky. Daylight now kills in ten minutes and every electric device is dead. Those who come out will live by night and by candle.','Гигантская вспышка на солнце сожгла небо. Дневной свет убивает за десять минут, вся электроника мертва. Вышедшие будут жить ночью и при свечах.','sun'],
['No More Air','Воздух кончается','Something in the ocean stopped making oxygen. The air outside is as thin as on the highest mountain and getting thinner. Those who come out must make air as well as food.','Что-то в океане перестало вырабатывать кислород. Воздух снаружи разрежен, как на самой высокой горе, и его всё меньше. Вышедшим придётся добывать не только еду, но и воздух.','air'],
['Plague of Teeth','Нашествие зубов','A spilled growth hormone made rats the size of dogs. They hunt in packs, dig through concrete and are not afraid of fire. Those who come out are no longer at the top of the food chain.','Из-за разлитого гормона роста крысы стали размером с собаку. Они охотятся стаями, роют бетон и не боятся огня. Вышедшие больше не на вершине пищевой цепи.','rats'],
['The Ground Opens','Земля раскрылась','Earthquakes have not stopped for a month. New volcanoes stand where capitals used to be. The map is useless. Those who come out must build light, move often and trust no floor.','Землетрясения не прекращаются уже месяц. На месте столиц стоят новые вулканы. Карты бесполезны. Вышедшим придётся строить легко, часто переезжать и не доверять полу.','quake'],
['Total Silence','Полная тишина','A signal from an unknown source destroys the hearing and then the mind of anyone who listens for an hour. It has not stopped. Those who come out must live without sound and find the transmitter.','Сигнал из неизвестного источника лишает слуха, а потом и рассудка любого, кто слушает его час. Он не смолкает. Вышедшим придётся жить без звука и искать передатчик.','sound'],
['Acid Season','Сезон кислоты','A chain of chemical plants exploded and the clouds never cleared. The rain dissolves metal, fields and lungs. Those who come out will need a chemist, a roof and a great deal of soap.','Цепочка химических заводов взорвалась, и тучи не рассеялись. Дождь разъедает металл, поля и лёгкие. Вышедшим понадобятся химик, крыша и очень много мыла.','acid'],
['The Forgetting','Забвение','A gas leak has erased the memory of everyone on the surface. They are alive, frightened and dangerous, like large children with cars. Those who come out will have to teach the world again.','Утечка газа стёрла память у всех на поверхности. Они живы, напуганы и опасны, как большие дети за рулём. Вышедшим придётся заново учить весь мир.','mind'],
['Last Drop','Последняя капля','A microbe that eats fresh water has reached every river and lake. Oceans are untouched. Wars over wells ended because the wells ended. Those who come out must make their own water.','Микроб, который поедает пресную воду, добрался до всех рек и озёр. Океаны целы. Войны за колодцы закончились вместе с колодцами. Вышедшим придётся делать воду самим.','drought'],
['The Long Night','Долгая ночь','Earth has stopped turning. This side has no sun, the other side has no shade. A thin band of evening lies 2,000 kilometres away. Those who come out have a very long walk ahead.','Земля перестала вращаться. На этой стороне нет солнца, на другой нет тени. Узкая полоса вечера в двух тысячах километров отсюда. Вышедшим предстоит очень долгая дорога.','night'],
['Paper Money','Бумажные деньги','Every bank, shop and government collapsed in one week. There is no monster outside, only seven billion hungry people with nothing to lose. Those who come out need trade, law and very good locks.','Все банки, магазины и правительства рухнули за неделю. Снаружи нет чудовищ, только семь миллиардов голодных людей, которым нечего терять. Вышедшим понадобятся торговля, закон и очень хорошие замки.','riot'],
['The Giants Wake','Пробуждение гигантов','Something very old climbed out of the ocean trench, and then four more followed. Each is as tall as a tower. They do not notice people, which does not help. Those who come out must live small and quiet.','Из океанской впадины вылезло что-то очень древнее, а следом ещё четверо. Каждый ростом с башню. Людей они не замечают, но от этого не легче. Вышедшим придётся жить тихо и незаметно.','giant']]
};
/* sex, age, able to have children */
DECKS.bio = 'f19y f23y f26y f28y f31y f34y f37y f41y f29n f35n f46n f52n f63n f71n f88n m18y m22y m25y m30y m33y m39y m44y m51y m58y m27n m36n m49n m66n m74n m90n'.split(' ').map(s => ({ sex: s[0], age: +s.slice(1, -1), kids: s.slice(-1) === 'y' }));

/* Special conditions. k: what it does; t: whom it needs (o other active, a any other card owner, x expelled, b open shelter card); c: which card kind.
   when: 'vote' can wait for a vote, 'tally' right after votes are shown, 'auto' works by itself. */
const H = [['health', 'health', 'здоровье'], ['hobby', 'hobby', 'хобби'], ['bag', 'baggage', 'багаж'], ['fact', 'fact', 'факт'], ['bio', 'biology', 'биологию']];
const kind = k => H.find(h => h[0] === k), SPEC = [];
const add = (k, o, en, ru, enT, ruT) => SPEC.push(Object.assign({ k, name: [en, ru], text: [enT, ruT] }, o));
for (const [k, en, ru] of [['health', 'Donor list', 'Список доноров'], ['hobby', 'New interests', 'Новые интересы'], ['bag', 'Wrong suitcase', 'Чужой чемодан'], ['fact', 'Mixed-up files', 'Перепутанные дела'], ['bio', 'Someone else\'s passport', 'Чужой паспорт']])
  add('swap', { c: k, t: 'o' }, en, ru, `Swap your ${kind(k)[1]} card with any player still in the game.`, `Обменяйся картой «${kind(k)[2].replace('биологию', 'биология')}» с любым неизгнанным игроком.`);
for (const [k, en, ru] of [['health', 'Second opinion', 'Второе мнение'], ['bag', 'Quick repacking', 'Быстрые сборы'], ['fact', 'Fresh start', 'С чистого листа'], ['hobby', 'Midlife change', 'Смена увлечений']])
  add('redraw', { c: k }, en, ru, `Discard your ${kind(k)[1]} card and draw a new one.`, `Сбрось свою карту «${kind(k)[2]}» и возьми новую.`);
for (const [k, en, ru] of [['health', 'Sudden diagnosis', 'Внезапный диагноз'], ['hobby', 'Wrong leaflet', 'Не тот кружок'], ['bag', 'Lost luggage', 'Потерянный багаж']])
  add('curse', { c: k, t: 'o' }, en, ru, `Choose a player. They discard their ${kind(k)[1]} card and draw a new one.`, `Выбери игрока. Он сбрасывает карту «${kind(k)[2]}» и берёт новую.`);
for (const [k, en, ru] of [['health', 'Epidemic', 'Эпидемия'], ['bag', 'Luggage carousel', 'Багажная лента'], ['hobby', 'Club night', 'Вечер по интересам'], ['fact', 'Gossip', 'Сплетни']])
  add('mix', { c: k }, en, ru, `Gather all open ${kind(k)[1]} cards of players still in the game, shuffle them and deal them back.`, `Собери все открытые карты «${kind(k)[2]}» неизгнанных игроков, перемешай и раздай заново.`);
add('expose', { t: 'o', c: '?' }, 'Interrogation', 'Допрос', 'Choose a player and a kind of card. They open it now.', 'Выбери игрока и вид карты. Он сразу её открывает.');
add('expose', { t: 'o', c: 'bio' }, 'Papers, please', 'Предъявите документы', 'Choose a player. They open their biology card now.', 'Выбери игрока. Он сразу открывает карту «биология».');
add('peek', { t: 'o', c: '?' }, 'Keyhole', 'Замочная скважина', 'Secretly look at one closed card of any player.', 'Тайно посмотри одну закрытую карту любого игрока.');
add('double', { when: 'vote' }, 'Loud voice', 'Громкий голос', 'Your vote counts twice in the next vote.', 'В ближайшем голосовании твой голос считается за два.');
add('mute', { t: 'a', when: 'vote' }, 'Lost ballot', 'Потерянный бюллетень', 'Choose a player. They do not vote in the next vote.', 'Выбери игрока. Он не голосует в ближайшем голосовании.');
add('shield', { when: 'vote' }, 'Untouchable', 'Неприкосновенность', 'Nobody can vote against you in the next vote.', 'В ближайшем голосовании против тебя нельзя голосовать.');
add('guard', { t: 'o', when: 'vote' }, 'Under my protection', 'Под моей защитой', 'Choose another player. Nobody can vote against them in the next vote.', 'Выбери другого игрока. В ближайшем голосовании против него нельзя голосовать.');
add('recount', { when: 'tally' }, 'Recount', 'Пересчёт', 'Play right after the votes are shown. They are cancelled and everybody votes again.', 'Сыграй сразу после вскрытия голосов. Они отменяются, и все голосуют заново.');
add('refit', { t: 'b' }, 'Renovation', 'Ремонт', 'Replace any open shelter card with a new one.', 'Замени любую открытую карту убежища на новую.');
add('annex', {}, 'Secret room', 'Тайная комната', 'Find one more room: add an extra open shelter card.', 'Нашлась ещё одна комната: добавь открытую карту убежища.');
add('news', {}, 'Breaking news', 'Экстренные новости', 'The reports were wrong. Replace the disaster with a new one.', 'Сводки ошибались. Замени катастрофу на новую.');
add('loot', { t: 'x' }, 'Left behind', 'Забытые вещи', 'Take the baggage of any expelled player and open it as your second baggage card.', 'Возьми багаж любого изгнанного и открой его как свой второй багаж.');
add('extra', {}, 'Double bottom', 'Двойное дно', 'Draw one more baggage card and open it.', 'Возьми ещё одну карту багажа и открой её.');
add('bond', { when: 'auto' }, 'Blood ties', 'Кровные узы', 'Protect {n}. If they are expelled, this card opens and you lose your vote for the rest of the game.', 'Береги: {n}. Если этого игрока изгонят, карта откроется, и ты потеряешь право голоса до конца игры.');

const KINDS = ['prof', 'bio', 'health', 'hobby', 'bag', 'fact'], MORE = ['phobia', 'nature'];
const LABEL = { prof: ['Profession', 'Профессия'], bio: ['Biology', 'Биология'], health: ['Health', 'Здоровье'], hobby: ['Hobby', 'Хобби'], bag: ['Baggage', 'Багаж'], fact: ['Fact', 'Факт'], phobia: ['Phobia', 'Фобия'], nature: ['Character', 'Характер'], spec: ['Special condition', 'Особое условие'], bunker: ['Shelter', 'Убежище'], threat: ['Threat', 'Угроза'], wild: ['Threat', 'Угроза'], supply: ['Supply', 'Припас'], cat: ['Disaster', 'Катастрофа'] };
const years = n => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'год' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'года' : 'лет'; };
/* -> [title, small print] */
function text(k, id, L) {
  if (k === 'bio') { const b = DECKS.bio[id]; return L ? [`${b.sex === 'f' ? 'Женщина' : 'Мужчина'}, ${b.age} ${years(b.age)}`, b.kids ? 'может иметь детей' : 'не может иметь детей'] : [`${b.sex === 'f' ? 'Woman' : 'Man'}, ${b.age}`, b.kids ? 'can have children' : 'cannot have children']; }
  if (k === 'spec') return [SPEC[id].name[L], SPEC[id].text[L]];
  if (k === 'cat') return [DECKS.cat[id][L], DECKS.cat[id][2 + L]];
  const s = DECKS[k][id][L], i = s.indexOf(': '); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 2)];
}
root.Cards = { DECKS, SPEC, KINDS, MORE, LABEL, text };
})(typeof window === 'undefined' ? globalThis : window);
