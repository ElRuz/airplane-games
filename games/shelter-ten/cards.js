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
Professional gamer: never sleeps, never loses|Киберспортсмен: не спит и не проигрывает
Paramedic: calm at ninety kilometres an hour|Фельдшер скорой: спокойствие на скорости девяносто
Welder: joins what others throw away|Сварщик: соединит то, что другие выбросят
Botanist: talks to plants, gets answers|Ботаник: говорит с растениями, и те отвечают
Lighthouse keeper: loneliness is part of the job|Смотритель маяка: одиночество входит в обязанности
Stage magician: the coin was never there|Фокусник: монеты там никогда не было
Shepherd: counts sheep and stays awake|Пастух: считает овец и не засыпает
Geologist: licks rocks to name them|Геолог: определяет камни на вкус
Roofer: has never looked down|Кровельщик: вниз не смотрит никогда
Hairdresser: knows everybody's secrets|Парикмахер: знает все чужие секреты
Anaesthetist: can end any argument|Анестезиолог: закончит любой спор
Glassblower: makes a jar out of sand|Стеклодув: сделает банку из песка
Sailor: ties forty kinds of knots|Моряк: вяжет сорок видов узлов
Customs officer: opens every bag|Таможенник: открывает каждую сумку
Lion tamer: raises one eyebrow, gets silence|Укротитель львов: поднимет бровь, и все молчат
History teacher: has seen this before, in books|Учитель истории: в книгах всё это уже было
Cheesemaker: patience and good mould|Сыровар: терпение и правильная плесень
Diver: works where phones do not|Водолаз: работает там, где телефоны не ловят
Blacksmith: any door hinge by dinner|Кузнец: любая петля к обеду
Watchmaker: hands that never shake|Часовщик: руки никогда не дрожат
Lift engineer: knows how to get people out|Лифтёр: умеет вызволять застрявших
Food critic: has never finished a plate|Ресторанный критик: ещё ни разу не доел до конца
Stuntman: falls down stairs for money|Каскадёр: падает с лестниц за деньги
Forensic expert: reads a room like a book|Криминалист: читает комнату как книгу
Translator: gets both sides to stop shouting|Переводчик: помирит тех, кто кричит на разных языках
Brewer: turns grain into friends|Пивовар: превращает зерно в друзей
Mountain rescuer: goes up when others come down|Горный спасатель: идёт вверх, когда все спускаются
Hydrologist: finds water under a car park|Гидролог: найдёт воду под парковкой
Sculptor: concrete is also a material|Скульптор: бетон тоже материал
Pest controller: knows how rats think|Дезинсектор: знает, как думают крысы
Notary: will want that in two copies|Нотариус: попросит в двух экземплярах
Clown: sad the rest of the day|Клоун: всё остальное время грустит
Physiotherapist: finds the spot that hurts|Массажист: находит именно то место, где болит
Croupier: sees every card you hide|Крупье: видит каждую спрятанную карту
Bricklayer: one more wall is one more day|Каменщик: ещё одна стена, ещё один день
Train driver: always on time, until today|Машинист поезда: всегда по расписанию, до сегодняшнего дня
Wedding planner: has handled bigger disasters|Свадебный распорядитель: бывали катастрофы и похуже
Mathematician: has already calculated the odds|Математик: шансы уже подсчитаны
Robotics engineer: the vacuum cleaner has a name|Робототехник: у пылесоса есть имя
Bodyguard: stands between you and the door|Телохранитель: стоит между вами и дверью
Fisherman: silence, a net and breakfast|Рыбак: тишина, сеть и завтрак
Radio host: fills any silence|Радиоведущий: заполнит любую тишину
Nutritionist: will hide the sugar|Диетолог: спрячет сахар
Cartographer: draws the way back|Картограф: нарисует дорогу обратно
Private detective: already followed one of you|Частный детектив: за одним из вас уже была слежка
Puppeteer: the doll disagrees with you|Кукольник: кукла с вами не согласна
Paediatrician: always has a sweet in a pocket|Педиатр: в кармане всегда конфета
Bomb disposal expert: ten fingers, a good sign|Сапёр: десять пальцев, хороший знак
Shoemaker: a new sole from an old tyre|Сапожник: новая подошва из старой шины
Hotel manager: apologises for the inconvenience|Управляющий отелем: просит прощения за неудобства
Astronomer: knows which star is falling|Астроном: знает, какая звезда падает
Philosopher: asks whether the door exists|Философ: спрашивает, существует ли дверь
Crane operator: lifts nine tons with two fingers|Крановщик: поднимает девять тонн двумя пальцами
Speech therapist: understands every mumble|Логопед: разберёт любое бормотание
Film director: wants to shoot that again|Кинорежиссёр: хочет переснять этот дубль
Game warden: can tell a wolf by its step|Егерь: узнаёт волка по следу
Barista: draws a heart on your last coffee|Бариста: нарисует сердце на вашем последнем кофе
Paratrooper: leaves by the window|Десантник: выходит через окно
Recycler: calls rubbish a resource|Переработчик мусора: называет хлам ресурсом
Traffic warden: will fine the tank|Парковочный инспектор: оштрафует и танк
Optician: grinds a lens from a bottle|Оптик: выточит линзу из бутылки
Sound engineer: hears the fan before it breaks|Звукорежиссёр: слышит вентилятор до поломки
Gravedigger's accountant: a very steady business|Бухгалтер похоронного бюро: дело всегда идёт
Ballet dancer: works through any pain|Артист балета: работает через любую боль
Potato breeder: seventeen new kinds so far|Селекционер картофеля: уже семнадцать новых сортов
Postman: delivers in any weather|Почтальон: доставит в любую погоду
Museum guard: please do not touch|Смотритель музея: просьба не трогать руками
Trauma nurse: sleeps standing up|Медбрат или медсестра травматологии: спит стоя
Chimney sweep: said to bring luck|Трубочист: говорят, приносит удачу
Dog trainer: people are easier|Кинолог: с людьми даже проще
Oil rig worker: two weeks of storm, then bingo|Нефтяник с платформы: две недели шторма, потом лото`),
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
Fast healing: cuts close in a day|Быстрое заживление: порезы проходят за день
Iron stomach: digests anything that stops moving|Железный желудок: переварит всё, что не убежало
Perfect eyesight: reads labels across the hall|Идеальное зрение: читает этикетки через весь зал
Arthritis: predicts the weather with a knee|Артрит: колено предсказывает погоду
Anaemia: pale, tired and always cold|Анемия: бледность, усталость и вечный холод
Bee sting allergy: carries one injection|Аллергия на укусы пчёл: с собой один укол
Hay fever: sneezes from March to October|Сенная лихорадка: чихает с марта по октябрь
Narcolepsy: falls asleep in mid-sent|Нарколепсия: засыпает на полусло
Hearing aid: switched off during arguments|Слуховой аппарат: выключен во время споров
Rare blood group: hard to help, great to have|Редкая группа крови: помочь трудно, иметь почётно
Universal donor: everybody's best friend|Универсальный донор: лучший друг для всех
Missing finger: do not ask about the saw|Нет одного пальца: про пилу лучше не спрашивать
Slipped disc: stuck in this pose since Monday|Грыжа позвоночника: с понедельника в этой позе
Bronchitis: coughs at three in the morning|Бронхит: кашель в три часа ночи
Vertigo: the floor moves, you just don't see it|Головокружения: пол качается, просто вы не видите
Gastritis: no spicy food, no jokes about it|Гастрит: ничего острого, и не шутите об этом
Slow heartbeat: doctors check twice|Медленный пульс: врачи проверяют дважды
Lactose intolerance: the milk powder is safe|Непереносимость лактозы: сухому молоку ничто не грозит
Eczema: scratches when nervous|Экзема: чешется от волнения
Never feels cold: shorts in January|Не чувствует холода: шорты в январе
Feels no pain: which is not as good as it sounds|Не чувствует боли: это хуже, чем кажется
Glass eye: comes in handy at parties|Стеклянный глаз: пригодится на вечеринке
Hiccups: day twenty-six|Икота: двадцать шестой день
Hepatitis: needs a diet and no alcohol|Гепатит: нужна диета и ни капли спиртного
Malaria: comes back every spring|Малярия: возвращается каждую весну
Haemophilia: one cut is a real problem|Гемофилия: один порез уже беда
Bad teeth: four of them, all at once|Больные зубы: четыре, и все сразу
Whooping cough: can be heard two floors away|Коклюш: слышно за два этажа
Flat feet: long walks are a punishment|Плоскостопие: долгая дорога как наказание
Caffeine addiction: dangerous before nine|Кофеиновая зависимость: до девяти утра опасно
Tremor: do not hand over the soup|Тремор: суп лучше не передавать
Wheelchair: faster than you on flat ground|Инвалидная коляска: по ровному быстрее вас
Recovering from surgery: stitches out next week|После операции: швы снимут через неделю
Metal plate in the skull: picks up the radio|Пластина в черепе: ловит радио
Night vision: needs no torch|Видит в темноте: фонарик не нужен
Overactive thyroid: eats for three|Больная щитовидка: ест за троих
Scurvy: hates fruit, regrets it now|Цинга: фрукты не нравились, а зря
Head lice: discovered this morning|Вши: обнаружены сегодня утром
Concussion: asks the same question again|Сотрясение мозга: задаёт один вопрос по кругу
Lung of a diver: seven litres, both sides|Лёгкие ныряльщика: семь литров
Sunlight allergy: finally in the right place|Аллергия на солнце: наконец-то подходящее место
Gambling addiction: bets on who leaves next|Игровая зависимость: ставит на то, кто выйдет следующим
Tapeworm: technically, there are two of you|Ленточный червь: строго говоря, вас двое
Phantom limb: the missing hand is itching|Фантомная боль: чешется рука, которой нет
Vaccinated against everything: twice|Привито всё, что можно: по два раза
Frostbite: two toes still under discussion|Обморожение: судьба двух пальцев ещё решается`),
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
Pranks|Розыгрыши
Beekeeping on the balcony|Пчёлы на балконе
Brewing cider|Домашний сидр
Mountain biking|Горный велосипед
Origami|Оригами
Metal detecting|Поиск с металлоискателем
Fencing|Фехтование
Baking sourdough|Хлеб на закваске
Marathon running|Марафонский бег
Stamp collecting|Коллекционирование марок
Soap making|Мыловарение
Parkour|Паркур
Crosswords in pen|Кроссворды сразу ручкой
Woodcarving|Резьба по дереву
Taxidermy|Изготовление чучел
Singing in the shower|Пение в душе
Throwing axes|Метание топоров
Reading tea leaves|Гадание на чайных листьях
Restoring old motorbikes|Восстановление старых мотоциклов
Sudoku|Судоку
Foraging for wild herbs|Сбор диких трав
Playing the drums|Игра на барабанах
Cave exploring|Спелеология
Arguing online|Споры в интернете
Keeping reptiles|Разведение рептилий
Weather balloons|Запуск метеозондов
Ice swimming|Моржевание
Leatherwork|Работа с кожей
Karate|Карате
Astrology|Астрология
Urban exploring|Прогулки по заброшенным зданиям
Smoking meat and fish|Копчение мяса и рыбы
Building model ships|Модели кораблей
Sleeping until noon|Сон до полудня
Learning dead languages|Изучение мёртвых языков
Juggling|Жонглирование
Diving for wrecks|Погружения к затонувшим кораблям
Embroidery with rude words|Вышивка неприличных слов
Telescope nights|Ночи у телескопа
Growing giant pumpkins|Выращивание гигантских тыкв
Role-playing games|Ролевые игры
Making candles|Свечеварение
Horse riding|Верховая езда
Graffiti|Граффити
Playing one song on the guitar|Гитара, одна песня
Dumpster diving|Поиск сокровищ на помойке
Building treehouses|Домики на деревьях
Competitive eating|Соревнования по поеданию еды
Solving unsolved crimes|Расследование нераскрытых дел
Sailing|Парусный спорт
Meditating loudly|Громкая медитация`),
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
Geiger counter|Счётчик Гейгера
Tent for two|Палатка на двоих
Box of 500 matches, waterproof|500 водостойких спичек
Sack of rice, 25 kg|Мешок риса, 25 кг
Accordion|Аккордеон
Pregnant goat|Беременная коза
Crossbow, no arrows|Арбалет без стрел
Dentist's drill|Бормашина
Three metres of sausage|Три метра колбасы
Walkie-talkies, one pair|Пара раций
Fishing net|Рыболовная сеть
Beginner's guide to surgery|Самоучитель по хирургии
Sleeping bag rated for -40 °C|Спальник до −40 °C
Parrot that repeats secrets|Попугай, который выдаёт секреты
Box of 200 candles|Коробка из 200 свечей
Bolt cutters|Болторез
Wedding dress|Свадебное платье
Barrel of pickled cabbage|Бочка квашеной капусты
Laptop with every film ever made|Ноутбук со всеми фильмами мира
Fire extinguisher|Огнетушитель
Ten kilos of salt|Десять килограммов соли
Handcuffs without a key|Наручники без ключа
Metal detector|Металлоискатель
Box of baby clothes|Коробка детской одежды
Hundred metres of climbing rope|Сто метров альпинистской верёвки
Telescope|Телескоп
Pressure cooker|Скороварка
Two rabbits, soon more|Два кролика, скоро больше
Bulletproof vest|Бронежилет
Bag of cement|Мешок цемента
Stolen painting, very famous|Краденая картина, очень известная
Vitamins for three years|Витамины на три года
Smoke grenades, a box|Ящик дымовых шашек
Old typewriter|Старая печатная машинка
Beard trimmer and scissors|Машинка для стрижки и ножницы
Kettlebell, 32 kg|Гиря, 32 кг
Inflatable mattress with a small hole|Надувной матрас с маленькой дыркой
Bottle of unknown pills|Банка неизвестных таблеток
Cast-iron stove|Чугунная печка
Drone with a camera|Дрон с камерой
Forty rolls of toilet paper|Сорок рулонов туалетной бумаги
Microscope|Микроскоп
Cat that hates everyone|Кошка, которая ненавидит всех
Set of kitchen knives|Набор кухонных ножей
Portable toilet|Переносной туалет
Safe nobody can open|Сейф, который никто не может открыть
Sack of seed potatoes|Мешок семенной картошки
Welding torch|Сварочная горелка
Box of 1,000 balloons|Коробка из 1000 воздушных шариков
Stretcher|Носилки
Jar of leeches|Банка пиявок
Snow shovel|Лопата для снега
Hammock|Гамак
Megaphone|Мегафон
Two hundred tea bags|Двести пакетиков чая
Gold bar|Слиток золота
School chemistry set|Школьный набор юного химика
Mousetraps, thirty|Тридцать мышеловок
Hand-drawn map of the sewers|Нарисованная от руки карта канализации
Bucket of paint and a brush|Ведро краски и кисть
Teddy bear with something sewn inside|Плюшевый мишка, внутри что-то зашито`),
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
Has the only key to the storeroom|Держит единственный ключ от склада
Can whistle louder than an alarm|Свистит громче любой сирены
Has the shelter builder's phone number|Имеет номер телефона строителя этого убежища
Never sleeps more than four hours|Никогда не спит дольше четырёх часов
Inherited a castle and lost it at cards|Имеет в прошлом замок, проигранный в карты
Can read lips|Читает по губам
Keeps a diary about everyone here|Ведёт дневник обо всех присутствующих
Escaped from prison through a laundry|За плечами побег из тюрьмы через прачечную
Knows morse code|Знает азбуку Морзе
Has a famous relative nobody likes|Имеет знаменитого родственника, которого никто не любит
Eats for two and admits it|Ест за двоих и не скрывает этого
Crossed a desert on foot|За плечами переход через пустыню пешком
Can forge any signature|Подделает любую подпись
Works badly in a team, by own admission|По собственному признанию, плохо работает в команде
Lived a year without speaking|За плечами год молчания
Has a black belt and a short fuse|Имеет чёрный пояс и слабые нервы
Knows how to butcher a deer|Умеет разделывать оленя
Is secretly recording this conversation|Тайно записывает этот разговор
Won the lottery and told nobody|Скрывает выигрыш в лотерею
Has a chip under the skin, origin unknown|Имеет под кожей чип неизвестного происхождения
Can drive a tank|Умеет водить танк
Is married to someone else at this door|Состоит в тайном браке с кем-то у этой двери
Predicted the date of the disaster|Есть старая запись, где названа дата катастрофы
Failed the medical exam eleven times|Одиннадцать проваленных экзаменов на врача
Can purify water with sand and charcoal|Очистит воду песком и углём
Faints when shouted at|Падает в обморок от крика
Has survived three shipwrecks|За плечами три кораблекрушения
Always carries a spoon|Всегда носит с собой ложку
Was a child star on television|В детстве был свой сериал на телевидении
Has a spare set of forged passports|Имеет запасной набор поддельных паспортов
Sews wounds with fishing line|Зашивает раны рыболовной леской
Knows the names of all the stars|Знает названия всех звёзд
Is on a diet of raw food only|Ест только сырую пищу
Took a bribe once, a large one|На совести одна взятка, крупная
Can talk to dogs, and they listen|Говорит с собаками, и те слушаются
Was in a coma for two years|Два года жизни прошли в коме
Can build a stove from bricks|Сложит печь из кирпичей
Does not believe in germs|Не верит в микробов
Has a vault full of vaccines somewhere|Имеет где-то хранилище с вакцинами
Taught survival to soldiers|Десять лет обучения солдат выживанию
Left a sibling behind to get here|Ради места у двери пришлось бросить родного брата
Counts everything aloud|Считает всё вслух
Holds a world record in standing still|Держит мировой рекорд по стоянию на месте
Can hack a simple lock with a phone|Взломает простой замок телефоном
Has eaten the group's last chocolate|На совести последняя шоколадка группы
Gives excellent haircuts in the dark|Отлично стрижёт в темноте
Lived with wolves for a summer|За плечами одно лето среди волков
Is the heir to a small kingdom|Имеет права на престол маленького королевства
Can make cheese from any milk|Сделает сыр из любого молока
Snores in two languages|Храпит на двух языках
Has a tattoo of the shelter's plan|Носит татуировку с планом этого убежища
Never apologises|Никогда не извиняется
Knows which mushrooms glow|Знает, какие грибы светятся
Was declared dead by mistake|По документам числится среди умерших
Can walk on hands for an hour|Час ходит на руках
Burned the shelter's guest list|На совести сожжённый список гостей убежища
Gets seasick on dry land|Страдает морской болезнью на суше
Donated a fortune to this project|На счету огромное пожертвование на это убежище
Remembers every phone number|Помнит все телефонные номера
Can set a broken bone|Умеет вправлять кости
Has never told a joke correctly|Ни одного правильно рассказанного анекдота
Is followed by bad luck, and proves it|Приносит неудачу и может это доказать
Learned farming from a computer game|Знает сельское хозяйство по компьютерной игре
Has saved a drowning child|На счету спасённый тонущий ребёнок
Knows a song that calms any baby|Знает песню, от которой засыпает любой младенец
Hides food under the pillow|Прячет еду под подушкой
Was a judge at dog shows|За плечами судейство на выставках собак
Can find north without a compass|Находит север без компаса
Has a loud enemy in this room|Имеет врага в этой комнате
Has already chosen the best bed|Знает, какая кровать лучшая, и уже её занимает
Lived in a submarine as a stowaway|За плечами месяц на подводной лодке без билета`),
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
Missing something important|Пропустить что-то важное
Snakes|Змеи
Thunder|Гром
Birds|Птицы
Lifts|Лифты
Dolls|Куклы
Moths|Мотыльки
Cold food|Холодная еда
Dirt under the nails|Грязь под ногтями
Children|Дети
Dogs|Собаки
Being watched|Чужой взгляд
Falling asleep|Засыпание
Robots|Роботы
Tunnels|Туннели
Phone calls|Телефонные звонки
Fog|Туман
Number 13|Число 13
Buttons|Пуговицы
Getting old|Старение
Responsibility|Ответственность
Whispering|Шёпот
Mould|Плесень
Tinned food|Консервы
Speaking in public|Публичные выступления
Locked doors|Запертые двери
Masks|Маски
Ghosts|Призраки
Ants|Муравьи
Hunger|Голод
Other people's cooking|Чужая готовка`),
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
Panic: breathes into a paper bag|Паникёрство: дышит в бумажный пакет
Sarcasm: nobody knows when it stops|Сарказм: никто не знает, где он кончается
Kindness: apologises to furniture|Доброта: извиняется перед мебелью
Perfectionism: has re-stacked your tins|Перфекционизм: ваши банки уже переставлены
Forgetfulness: went to fetch, hmm, something|Забывчивость: надо было принести, эм, что-то
Courage: volunteers before the question ends|Храбрость: вызывается раньше, чем дослушает
Gossip: the whole shelter knows by lunch|Болтливость: к обеду знает всё убежище
Shyness: spoke once, in April|Застенчивость: одна фраза, и та в апреле
Drama: every spoon dropped is a tragedy|Драматизм: упавшая ложка это трагедия
Thrift: washes and reuses tea bags|Бережливость: пакетик чая на пять раз
Revenge: keeps a neat list|Мстительность: ведёт аккуратный список
Trust: believes every one of you|Доверчивость: верит каждому из вас
Pedantry: corrects the evacuation sign|Педантичность: исправит ошибку на плане эвакуации
Recklessness: what does this lever do|Безрассудство: а что делает этот рычаг
Calm: yawned during the explosion|Невозмутимость: зевает во время взрыва
Bossiness: has made a cleaning rota|Командирский тон: график уборки уже висит
Humility: gives others all the credit|Скромность: все заслуги отдаёт другим
Pessimism: we are doomed, pass the bread|Пессимизм: мы обречены, передайте хлеб
Romance: falls in love every second week|Влюбчивость: новая любовь каждые две недели
Cunning: you agreed to it, somehow|Хитрость: вы почему-то уже согласились
Fairness: weighs the soup|Справедливость: взвешивает суп
Noise: hums, taps and slams doors|Шумность: напевает, стучит и хлопает дверями
Secrecy: answers questions with questions|Скрытность: отвечает вопросом на вопрос
Competitiveness: brushes teeth to win|Азарт: чистит зубы наперегонки
Tenderness: tucks everybody in|Заботливость: поправит одеяло каждому
Rebellion: breaks rules that help|Бунтарство: нарушает даже полезные правила
Dreaminess: listens, but not to you|Мечтательность: слушает, но не вас
Bluntness: says the number of calories aloud|Прямота: вслух назовёт, кто сколько съел
Superstition: will not sit on the thirteenth step|Суеверность: обходит тринадцатую ступеньку
Selflessness: last to eat, first to dig|Самоотверженность: ест после всех, копает раньше всех
Moodiness: check the weather before talking|Переменчивость: перед разговором проверьте погоду`),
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
Medical isolation ward|Медицинский изолятор
Hydroponic tomatoes, first crop ready|Помидоры на гидропонике, первый урожай готов
Swimming pool, half full|Бассейн, наполовину полный
Hot water for ten minutes a day|Горячая вода десять минут в день
Bakery oven|Хлебная печь
Wall of tinned beans, two years' worth|Стена консервированной фасоли, запас на два года
Security cameras that show the surface|Камеры, которые показывают поверхность
Dental chair with all the tools|Стоматологическое кресло со всеми инструментами
Red button without a label|Красная кнопка без подписи
Chapel with a real bell|Часовня с настоящим колоколом
Bunk beds, two too few|Двухъярусные кровати, двух не хватает
3D printer with plastic for a month|3D-принтер, пластика на месяц
Map room with every other shelter marked|Комната с картой всех остальных убежищ
Smell nobody can explain|Запах, который никто не может объяснить
Water recycling unit|Установка для очистки воды
Fish tank with edible carp|Аквариум со съедобным карпом
Prison cell with a solid lock|Камера с надёжным замком
Lights that switch off at nine|Свет, который гаснет в девять
Pharmacy, sorted by a perfectionist|Аптека, разложенная перфекционистом
Laundry with one working machine|Прачечная с одной рабочей машиной
Walls so thin that you hear breathing|Стены такие тонкие, что слышно дыхание
Tunnel that leads to the metro|Туннель, ведущий в метро
Solar panels hidden on the surface|Солнечные панели, спрятанные на поверхности
Piano, badly out of tune|Расстроенное пианино
Cellar of potatoes and onions|Погреб с картошкой и луком
Lift that stops between floors|Лифт, который застревает между этажами
School classroom with textbooks|Школьный класс с учебниками
Gas masks, all in children's sizes|Противогазы, все детских размеров
Goat pen, three goats|Загон, три козы
Voice on the speakers that gives orders|Голос из динамиков, который отдаёт приказы
Decontamination shower|Душ для обеззараживания
Coffee machine that still works|Кофемашина, которая ещё работает
Archive of secret documents|Архив секретных документов
Garage with parts for three cars|Гараж с запчастями для трёх машин
Leaking ceiling in the kitchen|Протекающий потолок на кухне
Nursery with six cradles|Ясли с шестью колыбелями
Beehives with a tunnel to the surface|Ульи с выходом на поверхность
Printing press|Печатный станок
Telescope tube through nine floors of rock|Труба телескопа сквозь девять этажей скалы
Cold store with twelve frozen strangers|Холодильная камера с двенадцатью замороженными людьми
Forge with an anvil|Кузница с наковальней
Table tennis hall|Зал для настольного тенниса
Alarm that rings for no reason|Сирена, которая включается без причины
Warm floor thanks to a hot spring|Тёплый пол благодаря горячему источнику
Wind turbine on the surface, slightly bent|Ветряк на поверхности, слегка погнутый
Door behind a door behind a door|Дверь за дверью за дверью`),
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
The outer door will not open from inside|Внешняя дверь не открывается изнутри
The sewage has started to rise|Канализация поднимается
Something is knocking from below|Кто-то стучит снизу
The heating failed, frost on the walls|Отопление отказало, на стенах иней
The food store is locked and the code is lost|Склад еды закрыт, а код потерян
A gas leak in the kitchen|Утечка газа на кухне
Someone is pregnant, and it is time|Кто-то вот-вот родит
The computer has locked all the doors|Компьютер запер все двери
Half the group wants to leave now|Половина группы хочет уйти прямо сейчас
A radio voice orders you to open the door|Голос по радио приказывает открыть дверь
The water tank is empty in three days|Воды в баке на три дня
Mould is eating the food supplies|Плесень съедает запасы еды
Rats have chewed through the cables|Крысы перегрызли кабели
Somebody is losing their mind|Кто-то теряет рассудок
The ceiling of the main hall has collapsed|В главном зале обрушился потолок
Two people are trapped in the lift|Двое застряли в лифте
A thief is emptying the medicine cabinet|Кто-то опустошает аптечку
The reactor alarm will not stop|Сирена реактора не умолкает
Everybody has toothache at the same time|У всех одновременно болят зубы
Neighbours from another shelter want your water|Соседи из другого убежища хотят вашу воду
Nobody remembers how to restart the filters|Никто не помнит, как снова запустить фильтры`),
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
A wildfire is moving towards you|На вас идёт лесной пожар
A bear has moved into your cave|В вашей пещере поселился медведь
Acid rain begins in one hour|Через час начнётся кислотный дождь
The bridge is down and the river is wild|Мост рухнул, а река бурная
A sniper is watching the only road|Единственную дорогу держит снайпер
You are lost, and the compass spins|Вы заблудились, а компас крутится
Two of you ate the wrong berries|Двое из вас съели не те ягоды
A snake has bitten someone in the tent|В палатке кого-то укусила змея
A soldier patrol demands your documents|Солдатский патруль требует документы
Your shoes have fallen apart|Ваша обувь развалилась
A landslide has blocked the valley|Оползень перекрыл долину
Wild dogs have found your food|Дикие псы нашли вашу еду
A child is crying in the ruins|В руинах плачет ребёнок
The last matches are wet|Последние спички намокли
The ground is sinking into a swamp|Земля уходит в болото
A strange tribe invites you to dinner|Незнакомое племя зовёт вас на ужин
Heat of 50 °C and no shade|Жара 50 °C и никакой тени
A broken leg, two days from camp|Сломана нога, а до лагеря два дня пути
Your camp is on somebody's land|Ваш лагерь стоит на чужой земле
Thick smoke, and nobody can breathe|Густой дым, дышать нечем
A cult wants one of you to stay|Секта хочет оставить одного из вас себе`),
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
Flour mill by a stream|Мельница у ручья
Greenhouse with a broken roof|Теплица с разбитой крышей
Motorbike with a sidecar|Мотоцикл с коляской
Beehives behind an old church|Ульи за старой церковью
Cow that still gives milk|Корова, которая ещё даёт молоко
School bus full of jackets|Школьный автобус, полный курток
Sack of flour|Мешок муки
Hot spring|Горячий источник
Water tower with a ladder|Водонапорная башня с лестницей
First aid kit from a train|Аптечка из поезда
Raft made of barrels|Плот из бочек
Orchard full of apples|Яблоневый сад с урожаем
Radio mast on a hill|Радиомачта на холме
Hunting traps|Охотничьи капканы
Railway carriage with a stove|Вагон с печкой
Goats on a mountain meadow|Козы на горном лугу
Farmhouse with a cellar|Фермерский дом с погребом
Crate of army rations|Ящик армейских пайков
Boxes of warm boots|Коробки тёплых ботинок
Rowing boat|Вёсельная лодка
Chapel with thick walls|Часовня с толстыми стенами
Bag of tools from a garage|Сумка инструментов из автосервиса
Map of old army stores|Карта старых армейских складов
Four bicycles|Четыре велосипеда
Vet's surgery with a full cupboard|Ветклиника с полным шкафом
Hens in an empty supermarket|Куры в пустом супермаркете
Solar lamps from a garden shop|Солнечные фонари из садового магазина
Sheepdog looking for sheep|Овчарка, которая ищет овец
Barn full of dry hay|Сарай, полный сухого сена
Rain barrels and a hose|Бочки для дождя и шланг
Hot air balloon, slightly burnt|Воздушный шар, слегка подгоревший
Treehouse that three can sleep in|Домик на дереве для троих
Binoculars and a flare gun|Бинокль и ракетница
Salt mine with dry rooms|Соляная шахта с сухими залами
Smokehouse with six hams|Коптильня с шестью окороками
Mobile library with a full tank|Библиотека на колёсах с полным баком`),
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
['The Giants Wake','Пробуждение гигантов','Something very old climbed out of the ocean trench, and then four more followed. Each is as tall as a tower. They do not notice people, which does not help. Those who come out must live small and quiet.','Из океанской впадины вылезло что-то очень древнее, а следом ещё четверо. Каждый ростом с башню. Людей они не замечают, но от этого не легче. Вышедшим придётся жить тихо и незаметно.','giant'],
['The Grey Fog','Серый туман','A fog rolled in from the sea and never left. You cannot see your own hands, and something in it moves without a sound. Those who come out must find their way by touch and never walk alone.','С моря пришёл туман и больше не ушёл. Не видно собственных рук, и кто-то бесшумно в нём ходит. Вышедшим придётся искать дорогу на ощупь и никогда не ходить поодиночке.','fog'],
['Sand Everywhere','Повсюду песок','The deserts started to walk. Dunes have swallowed forests, farms and every city south of the snow. Those who come out will need shade, deep wells and something that still grows in sand.','Пустыни сдвинулись с места. Дюны поглотили леса, фермы и все города южнее снегов. Вышедшим понадобятся тень, глубокие колодцы и то, что ещё растёт в песке.','sand'],
['Broken Moon','Расколотая луна','The moon has cracked in three. Pieces fall every night and the tides have gone mad. Those who come out must read the sky, stay away from the coast and be ready to run.','Луна раскололась на три части. Обломки падают каждую ночь, приливы сошли с ума. Вышедшим придётся следить за небом, держаться подальше от берега и быть готовыми бежать.','moon'],
['The Big Sleep','Большой сон','People go to bed and do not wake up. They breathe, smile and slowly starve. Nobody knows what they are dreaming about. Those who come out must sleep in turns and find the cause.','Люди ложатся спать и не просыпаются. Они дышат, улыбаются и медленно слабеют от голода. Никто не знает, что им снится. Вышедшим придётся спать по очереди и искать причину.','sleep'],
['Mushroom Kingdom','Грибное царство','A fungus from melted ice spreads on every warm surface, and people are warm. Whole towns now stand still and point towards the light. Those who come out need masks, fire and dry air.','Грибок из растаявшего льда растёт на всём тёплом, а люди тёплые. Целые города замерли и тянутся к свету. Вышедшим понадобятся маски, огонь и сухой воздух.','spore'],
['Year of the Locust','Год саранчи','The swarm is as wide as a country. It ate the wheat, then the trees, then the curtains. Those who come out will find bare ground and must grow food where wings cannot reach.','Рой шириной с целую страну. Он съел пшеницу, потом деревья, потом шторы. Вышедшие увидят голую землю, и им придётся растить еду там, куда не достанут крылья.','locust'],
['The Copies','Двойники','Every person on the surface met their exact double, and only one of the two came home. Copies look right but never blink. Those who come out must find a way to tell who is who.','Каждый человек на поверхности встретил своего точного двойника, и домой вернулся только один. Двойники похожи во всём, но не моргают. Вышедшим придётся научиться отличать своих.','twin'],
['Weightless Hour','Час невесомости','Once a day gravity switches off for an hour, and nobody knows when. Cars, lakes and cows come down again very hard. Those who come out must tie down everything they love.','Раз в день притяжение исчезает на час, и никто не знает когда. Машины, озёра и коровы потом очень больно падают. Вышедшим придётся привязывать всё, что им дорого.','float'],
['Wrong Century','Не тот век','An experiment tore a hole in time. The forests are full of animals that died out long ago, and they are hungry. Those who come out will need strong fences, hunters and very fast legs.','Эксперимент прорвал дыру во времени. Леса полны давно вымерших животных, и они голодны. Вышедшим понадобятся крепкие ограды, охотники и очень быстрые ноги.','dino'],
['Empty Cradles','Пустые колыбели','No child has been born anywhere for nineteen years, and the last towns are fighting over the reason. Those who come out carry the last hope, and everyone outside will want to have it.','Уже девятнадцать лет нигде не рождаются дети, и последние города воюют из-за причины. Вышедшие несут последнюю надежду, и все снаружи захотят её заполучить.','cradle'],
['Rust','Ржавчина','A new microbe eats metal. Bridges fell in a week, then cars, then the tools to repair them. Those who come out will rebuild the world with wood, stone, glass and rope.','Новый микроб ест металл. За неделю рухнули мосты, потом машины, потом инструменты для ремонта. Вышедшим придётся строить мир заново из дерева, камня, стекла и верёвок.','rust'],
['The Endless Storm','Бесконечная буря','One hurricane has joined with all the others and now circles the planet without a break. Nothing taller than a man is still standing. Those who come out must live low, heavy and close to the ground.','Один ураган слился со всеми остальными и теперь без остановки кружит вокруг планеты. Не устояло ничего выше человека. Вышедшим придётся жить низко, прочно и у самой земли.','storm']]
};
/* sex, age, able to have children */
DECKS.bio = 'f19y f23y f26y f28y f31y f34y f37y f41y f29n f35n f46n f52n f63n f71n f88n m18y m22y m25y m30y m33y m39y m44y m51y m58y m27n m36n m49n m66n m74n m90n f18y f21y f24y f27y f30y f33y f36y f39y f43y f33n f41n f49n f57n f67n f79n m19y m20y m24y m28y m32y m36y m42y m47y m55y m62y m24n m41n m54n m61n m82n f20y f22y f25y f29y f32y f35y f38y f40y f42y f45y f24n f31n f38n f44n f48n f55n f60n f65n f69n f74n m21y m23y m26y m29y m31y m34y m37y m40y m46y m53y m21n m32n m38n m45n m52n m57n m64n m69n m78n m85n'.split(' ').map(s => ({ sex: s[0], age: +s.slice(1, -1), kids: s.slice(-1) === 'y' }));

/* Special conditions. k: what it does; t: whom it needs (o other active, a any other card owner, x expelled, b open shelter card); c: which card kind.
   when: 'vote' can wait for a vote, 'tally' right after votes are shown, 'auto' works by itself. */
const H = [['health', 'health', 'здоровье'], ['hobby', 'hobby', 'хобби'], ['bag', 'baggage', 'багаж'], ['fact', 'fact', 'факт'], ['bio', 'biology', 'биологию'], ['prof', 'profession', 'профессию']];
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

/* later additions stand at the end, so that saved games keep their cards */
const nom = k => kind(k)[2].replace(/ию$/, 'ия');
add('swap', { c: 'prof', t: 'o' }, 'Job exchange', 'Обмен рабочими местами', 'Swap your profession card with any player still in the game.', 'Обменяйся картой «профессия» с любым неизгнанным игроком.');
for (const [k, en, ru] of [['bio', 'New documents', 'Новые документы'], ['prof', 'Night school', 'Вечерние курсы']])
  add('redraw', { c: k }, en, ru, `Discard your ${kind(k)[1]} card and draw a new one.`, `Сбрось свою карту «${nom(k)}» и возьми новую.`);
for (const [k, en, ru] of [['prof', 'Fake diploma', 'Поддельный диплом'], ['fact', 'Rewritten past', 'Переписанное прошлое'], ['bio', 'Registry error', 'Ошибка в паспорте']])
  add('curse', { c: k, t: 'o' }, en, ru, `Choose a player. They discard their ${kind(k)[1]} card and draw a new one.`, `Выбери игрока. Он сбрасывает карту «${nom(k)}» и берёт новую.`);
for (const [k, en, ru] of [['prof', 'Staff rotation', 'Кадровая перестановка'], ['bio', 'Costume party', 'Маскарад']])
  add('mix', { c: k }, en, ru, `Gather all open ${kind(k)[1]} cards of players still in the game, shuffle them and deal them back.`, `Собери все открытые карты «${nom(k)}» неизгнанных игроков, перемешай и раздай заново.`);
for (const [k, en, ru] of [['health', 'Medical check', 'Медосмотр'], ['bag', 'Baggage check', 'Досмотр багажа'], ['hobby', 'Tell us about yourself', 'Расскажите о себе'], ['fact', 'Old acquaintance', 'Старые знакомые']])
  add('expose', { t: 'o', c: k }, en, ru, `Choose a player. They open their ${kind(k)[1]} card now.`, `Выбери игрока. Он сразу открывает карту «${nom(k)}».`);
const twin = (n, en, ru) => { const s = SPEC.find(s => s.name[0] === n); SPEC.push(Object.assign({}, s, { name: [en, ru] })); };
twin('Keyhole', 'Binoculars', 'Бинокль'); twin('Loud voice', 'Megaphone', 'Мегафон'); twin('Lost ballot', 'Dried-up pen', 'Ручка не пишет'); twin('Untouchable', 'Perfect alibi', 'Железное алиби'); twin('Recount', 'Jammed ballot box', 'Сломанная урна');
twin('Renovation', 'Building permit', 'Перепланировка'); twin('Secret room', 'Behind the wallpaper', 'За обоями'); twin('Breaking news', 'The other channel', 'Другой канал'); twin('Left behind', 'Finders keepers', 'Кто нашёл, того и вещь'); twin('Double bottom', 'Unclaimed parcel', 'Ничья посылка');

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
