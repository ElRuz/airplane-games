/* The Spy's Ticket: every place, part and question. All of it is our own.
   name: what the departures board shows; | starts a new line, and no line is longer than 12 letters. parts: six people you may be there. */
(function (root) {
'use strict';
const L = (id, en, ru, parts) => ({ id, name: [en, ru], parts: parts.split(';').map(p => p.split('/')) });
const PLACES = [
  L('lighthouse', 'LIGHTHOUSE', 'МАЯК', 'Lighthouse keeper/Смотритель маяка;Lost sailor/Заблудившийся моряк;Painter/Художник;Lamp repairer/Мастер по лампам;Bird watcher/Любитель птиц;School visitor/Школьник на экскурсии'),
  L('market', 'NIGHT|MARKET', 'НОЧНОЙ|РЫНОК', 'Noodle cook/Повар лапши;Lantern seller/Продавец фонариков;Hungry tourist/Голодный турист;Street musician/Уличный музыкант;Night guard/Ночной охранник;Bargain hunter/Охотник за скидками'),
  L('tea', 'TEA|PLANTATION', 'ЧАЙНАЯ|ПЛАНТАЦИЯ', 'Tea picker/Сборщик чая;Tea taster/Дегустатор;Tractor driver/Тракторист;Photographer/Фотограф;Plantation owner/Хозяин плантации;Lost hiker/Заблудившийся путник'),
  L('volcano', 'VOLCANO|STATION', 'СТАНЦИЯ|НА ВУЛКАНЕ', 'Volcano scientist/Вулканолог;Helicopter pilot/Пилот вертолёта;Station cook/Повар станции;Film-maker/Документалист;Nervous trainee/Взволнованный стажёр;Mountain guide/Горный проводник'),
  L('bees', 'BEE FARM', 'ПАСЕКА', 'Beekeeper/Пчеловод;Honey seller/Продавец мёда;Hive builder/Мастер ульев;Visitor afraid of bees/Гость, который боится пчёл;Flower grower/Цветовод;Honey taster/Дегустатор мёда'),
  L('icecream', 'ICE CREAM|VAN', 'ФУРГОН|МОРОЖЕНОГО', 'Ice cream seller/Продавец мороженого;First in the queue/Первый в очереди;Child without money/Ребёнок без денег;Van driver/Водитель фургона;Flavour inventor/Изобретатель вкусов;Passing jogger/Бегун мимо'),
  L('cablecar', 'CABLE CAR', 'КАНАТНАЯ|ДОРОГА', 'Cabin operator/Оператор кабины;Skier/Лыжник;Passenger afraid of heights/Пассажир, который боится высоты;Mechanic/Механик;Mountain rescuer/Горный спасатель;Couple on a date/Влюблённый на свидании'),
  L('icerink', 'ICE RINK', 'КАТОК', 'Figure skater/Фигурист;Ice machine driver/Водитель ледовой машины;Total beginner/Полный новичок;Skate renter/Прокатчик коньков;Coach/Тренер;Hot chocolate seller/Продавец какао'),
  L('planetarium', 'PLANETARIUM', 'ПЛАНЕТАРИЙ', 'Star guide/Лектор о звёздах;Projector operator/Оператор проектора;Sleepy visitor/Сонный посетитель;Astronomer/Астроном;Curious child/Любопытный ребёнок;Ticket checker/Билетёр'),
  L('dogs', 'DOG SCHOOL', 'ШКОЛА|ДЛЯ СОБАК', 'Dog trainer/Кинолог;Owner of a stubborn dog/Хозяин упрямой собаки;Vet/Ветеринар;Groomer/Грумер;Dog walker/Выгульщик собак;Cat person/Любитель кошек'),
  L('toys', 'TOY|WORKSHOP', 'МАСТЕРСКАЯ|ИГРУШЕК', 'Toy maker/Мастер игрушек;Toy tester/Испытатель игрушек;Doll painter/Художник по куклам;Customer/Покупатель;Apprentice/Подмастерье;Teddy bear doctor/Доктор плюшевых мишек'),
  L('barber', 'BARBERSHOP', 'БАРБЕРШОП', 'Barber/Барбер;Customer with a huge beard/Клиент с огромной бородой;Trainee/Ученик;Receptionist/Администратор;Next in line/Следующий в очереди;Child getting a first haircut/Ребёнок на первой стрижке'),
  L('boat', 'FISHING|BOAT', 'РЫБОЛОВНЫЙ|КАТЕР', 'Captain/Капитан;Fisher/Рыбак;Ship cook/Кок;Seasick guest/Гость с морской болезнью;Net repairer/Мастер по сетям;Marine biologist/Морской биолог'),
  L('dentist', 'DENTIST', 'СТОМАТОЛОГ', 'Dentist/Стоматолог;Nurse/Медсестра;Scared patient/Испуганный пациент;Receptionist/Администратор;Parent in the waiting room/Родитель в коридоре;Toothpaste salesperson/Торговый агент с пастой'),
  L('lost', 'LOST AND|FOUND', 'БЮРО|НАХОДОК', 'Clerk/Сотрудник бюро;Owner of a lost umbrella/Хозяин потерянного зонта;Honest finder/Честный прохожий;Forgetful professor/Рассеянный профессор;Cleaner/Уборщик;Suitcase collector/Собиратель чемоданов'),
  L('greenhouse', 'GREENHOUSE', 'ОРАНЖЕРЕЯ', 'Gardener/Садовник;Botanist/Ботаник;Cactus collector/Коллекционер кактусов;Butterfly expert/Знаток бабочек;Visitor with allergies/Посетитель с аллергией;Landscape artist/Художник'),
  L('penguins', 'PENGUIN|ISLAND', 'ОСТРОВ|ПИНГВИНОВ', 'Penguin researcher/Исследователь пингвинов;Wildlife photographer/Фотограф природы;Boat captain/Капитан судна;Frozen tourist/Замёрзший турист;Camp cook/Повар лагеря;Drone pilot/Оператор дрона'),
  L('aquarium', 'AQUARIUM', 'ОКЕАНАРИУМ', 'Diver/Водолаз;Fish feeder/Кормилец рыб;Tour guide/Экскурсовод;Window cleaner/Мойщик стёкол;Lost child/Потерявшийся ребёнок;Shark expert/Знаток акул'),
  L('waterpark', 'WATER PARK', 'АКВАПАРК', 'Lifeguard/Спасатель;Slide tester/Испытатель горок;Swimming teacher/Учитель плавания;Snack seller/Продавец закусок;Person who cannot swim/Гость, который не умеет плавать;Water engineer/Инженер по воде'),
  L('camels', 'CAMEL|CARAVAN', 'КАРАВАН|В ПУСТЫНЕ', 'Caravan leader/Вожак каравана;Trader/Торговец;Water carrier/Водонос;Tired traveller/Усталый путник;Map reader/Штурман;Storyteller/Сказитель'),
  L('orchestra', 'ORCHESTRA|REHEARSAL', 'РЕПЕТИЦИЯ|ОРКЕСТРА', 'Conductor/Дирижёр;Violinist/Скрипач;Drummer/Барабанщик;Late trumpeter/Опоздавший трубач;Composer/Композитор;Piano tuner/Настройщик рояля'),
  L('cooking', 'COOKING|SHOW', 'КУЛИНАРНОЕ|ШОУ', 'Star chef/Звёздный повар;Contestant/Участник;Judge/Судья;Camera operator/Телеоператор;Dishwasher/Посудомойщик;Audience member/Зритель'),
  L('castle', 'HAUNTED|CASTLE', 'ЗАМОК С|ПРИВИДЕНИЕМ', 'Ghost/Привидение;Night guide/Ночной экскурсовод;Ghost hunter/Охотник за привидениями;Butler/Дворецкий;Brave tourist/Смелый турист;Castle owner/Хозяин замка'),
  L('radio', 'RADIO|STATION', 'РАДИО|СТАНЦИЯ', 'Morning host/Утренний ведущий;Sound engineer/Звукорежиссёр;Famous guest/Известный гость;News reader/Диктор новостей;Caller who won a prize/Слушатель, выигравший приз;Intern with coffee/Стажёр с кофе'),
  L('bakery', 'BAKERY', 'ПЕКАРНЯ', 'Baker/Пекарь;Cake decorator/Кондитер;Regular customer/Постоянный покупатель;Bread delivery driver/Развозчик хлеба;Cashier/Кассир;Food critic/Ресторанный критик'),
  L('carwash', 'CAR WASH', 'АВТОМОЙКА', 'Car washer/Мойщик машин;Taxi driver/Таксист;Owner of a muddy jeep/Хозяин грязного джипа;Cashier/Кассир;Polish expert/Мастер полировки;Passenger who left the window open/Пассажир, забывший закрыть окно'),
  L('dig', 'DINOSAUR|DIG', 'РАСКОПКИ|ДИНОЗАВРА', 'Dinosaur expert/Палеонтолог;Digger/Землекоп;Museum buyer/Представитель музея;Student/Студент;Bone cleaner/Чистильщик костей;Reporter/Репортёр'),
  L('balloon', 'HOT AIR|BALLOON', 'ВОЗДУШНЫЙ|ШАР', 'Balloon pilot/Пилот шара;Passenger/Пассажир;Weather watcher/Метеоролог;Ground helper/Наземный помощник;Photographer/Фотограф;Accidental passenger/Случайный пассажир'),
  L('karaoke', 'KARAOKE', 'КАРАОКЕ', 'Terrible singer/Ужасный певец;Secret star/Тайная звезда;Song picker/Ведущий;Shy friend/Стеснительный друг;Waiter/Официант;Neighbour who came to complain/Сосед, пришедший жаловаться'),
  L('treehouse', 'TREE HOUSE', 'ДОМ НА|ДЕРЕВЕ', 'Builder/Строитель;Club leader/Глава тайного клуба;Younger brother or sister/Младший в семье;Squirrel watcher/Наблюдатель за белками;Parent bringing lunch/Родитель с обедом;Guest who fears ladders/Гость, который боится лестниц'),
  L('moon', 'MOON BASE', 'ЛУННАЯ|БАЗА', 'Base commander/Командир базы;Rover driver/Водитель лунохода;Space gardener/Космический садовник;Doctor/Врач;First tourist/Первый турист;Rock collector/Собиратель камней'),
  L('cinema', 'ROOFTOP|CINEMA', 'КИНОТЕАТР|НА КРЫШЕ', 'Projectionist/Киномеханик;Popcorn seller/Продавец попкорна;Film critic/Кинокритик;Late viewer/Опоздавший зритель;Neighbour with a view/Сосед с видом на экран;Person who talks during films/Зритель, который болтает')
];
/* ideas for people who do not know what to ask */
const ASK = `What is the weather like here?/Какая здесь погода?
What are you wearing?/Во что вы одеты?
What can you hear right now?/Что вы сейчас слышите?
What does it smell like here?/Чем здесь пахнет?
How did you get here?/Как вы сюда добрались?
How long will you stay?/Надолго вы здесь?
Would you bring a small child?/Вы бы взяли сюда маленького ребёнка?
What did it cost to get in?/Сколько стоил вход?
What is under your feet?/Что у вас под ногами?
Who is in charge here?/Кто здесь главный?
What could go wrong today?/Что сегодня может пойти не так?
What would you never do here?/Чего бы вы здесь никогда не сделали?
Is it better in the day or at night?/Здесь лучше днём или ночью?
What are you holding?/Что у вас в руках?
Would your grandmother like it?/Понравилось бы здесь вашей бабушке?
What should I have packed?/Что мне нужно было взять с собой?
How many people are around you?/Сколько людей вокруг вас?
What do people complain about here?/На что здесь жалуются?
Can you eat here?/Можно ли здесь поесть?
When did you last come?/Когда вы были здесь в прошлый раз?
What colour do you see most?/Какого цвета здесь больше всего?
Are you working or resting?/Вы здесь работаете или отдыхаете?
What photo would you take?/Что бы вы здесь сфотографировали?
Do you need training to be here?/Нужно ли чему-то учиться, чтобы быть здесь?
What happens when it gets dark?/Что здесь бывает, когда темнеет?
Is it loud?/Здесь шумно?
What would make you leave at once?/Что заставило бы вас сразу уйти?
Would you like to live here?/Хотели бы вы здесь жить?
What would you buy here?/Что бы вы здесь купили?
How are the others behaving?/Как ведут себя остальные?
What are your hands doing?/Чем заняты ваши руки?
Is there a queue?/Здесь есть очередь?
What rule must everybody follow?/Какое правило здесь соблюдают все?
Is this a good place for a first date?/Подходит ли это место для первого свидания?
What do you do in an emergency?/Что делать, если что-то случится?
What is the best part of the day here?/Какое время дня здесь самое лучшее?`.split('\n').map(s => s.split('/'));
root.Data = { PLACES, ASK };
})(typeof window === 'undefined' ? globalThis : window);
