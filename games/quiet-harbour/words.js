/* Quiet Harbour: names of the roles and the longer texts, English and Russian. */
(function () {
'use strict';
const ROLE = {
  town: { name: ['Townsperson', 'Житель'], many: ['Townsfolk', 'Жители'], text: ['You have no secret powers, only your eyes and your vote. Find the Mafia before they empty the town.', 'Особых умений нет, только внимание и голос. Найдите мафию, пока город не опустел.'] },
  detective: { name: ['Detective', 'Комиссар'], many: ['Detective', 'Комиссар'], text: ['Every night you look into one window and learn whether that person works against the town.', 'Каждую ночь вы заглядываете в одно окно и узнаёте, действует ли этот человек против города.'] },
  doctor: { name: ['Doctor', 'Доктор'], many: ['Doctor', 'Доктор'], text: ['Every night you sit with one person, and nobody can take them away. You may choose yourself, but never the same person twice in a row.', 'Каждую ночь вы дежурите у одного человека, и его не смогут увезти. Можно выбрать себя, но нельзя одного и того же две ночи подряд.'] },
  keeper: { name: ['Lighthouse Keeper', 'Смотритель маяка'], many: ['Lighthouse Keeper', 'Смотритель маяка'], text: ['Once in the game you can turn the lamp to full power. That night the boat cannot sail unseen, and nobody is taken.', 'Один раз за игру вы можете зажечь маяк на полную силу. В эту ночь лодка не выйдет незамеченной, и никого не увезут.'] },
  mafia: { name: ['Mafia', 'Мафия'], many: ['Mafia', 'Мафия'], text: ['At night you and your partners choose who leaves on the night boat. By day, look like everybody else.', 'Ночью вы с напарниками решаете, кого увезёт ночная лодка. Днём ничем не выделяйтесь.'] },
  don: { name: ['The Don', 'Дон'], many: ['The Don', 'Дон'], text: ['You lead the Mafia. If your partners disagree, your choice counts. Every night you also look for the Detective.', 'Вы главный в мафии. Если напарники не согласны, решает ваш выбор. А ещё каждую ночь вы ищете комиссара.'] },
  loner: { name: ['Loner', 'Одиночка'], many: ['Loner', 'Одиночка'], text: ['You play against everybody. Every night you take one person away in your own boat. You win if you are one of the last two.', 'Вы играете против всех. Каждую ночь вы увозите одного человека на своей лодке. Вы побеждаете, если останетесь в последней двойке.'] }
};
const RULES = [`
<h3>The idea</h3><p>A few people in this town are secretly the Mafia. Every night they send somebody away on the night boat. Every evening the town votes, and one suspect leaves on the ferry.</p>
<h3>Who wins</h3><ul><li><b>The town</b> wins when the last of the Mafia has sailed away.</li><li><b>The Mafia</b> wins when they are at least half of those left.</li><li><b>The Loner</b>, if there is one, wins by being among the last two. The others cannot win while the Loner is still in town.</li></ul>
<h3>Night</h3><ul><li>Everybody looks only at their own phone, and everybody taps a window. So nobody can see who has a secret job.</li><li>The Mafia, the Detective, the Doctor and the others do their work. Townsfolk mark the person they suspect.</li><li>The first night is quiet. The Mafia meets, the Detective makes a first check, and nobody is taken.</li></ul>
<h3>Morning</h3><p>You see who is gone. If at least two townsfolk suspected the same person most, the town whispers that name. The Mafia cannot influence the whisper.</p>
<h3>Day and vote</h3><ul><li>Talk, accuse, defend yourself. You may lie about your role, but never show your screen.</li><li>When more than half are ready, everybody votes in secret. Then all votes are shown.</li><li>Equal votes: those people get half a minute each, and you vote once more. Equal again: everybody stays.</li></ul>
<h3>After you leave</h3><p>You see all the roles and can watch the rest from the deck. Keep the secrets to yourself.</p>
<h3>One phone</h3><p>At night the phone goes round, and each person has a turn. For the vote, count to three and all point at once.</p>
<h3>Playing apart</h3><p>The game has no voice chat, so start a group call first.</p>`, `
<h3>Суть</h3><p>Среди жителей города прячется мафия. Каждую ночь она увозит кого-то на ночной лодке. Каждый вечер город голосует, и один подозреваемый уезжает на пароме.</p>
<h3>Кто побеждает</h3><ul><li><b>Город</b> побеждает, когда уехал последний из мафии.</li><li><b>Мафия</b> побеждает, когда её не меньше половины оставшихся.</li><li><b>Одиночка</b>, если он в игре, побеждает, оказавшись в последней двойке. Пока он в городе, остальные победить не могут.</li></ul>
<h3>Ночь</h3><ul><li>Каждый смотрит только в свой телефон, и каждый нажимает на чьё-то окно. Поэтому не видно, у кого есть тайное дело.</li><li>Мафия, комиссар, доктор и другие делают свою работу. Жители отмечают, кого подозревают.</li><li>Первая ночь спокойная. Мафия знакомится, комиссар делает первую проверку, никого не увозят.</li></ul>
<h3>Утро</h3><p>Вы узнаёте, кого больше нет. Если хотя бы двое жителей сильнее всего подозревали одного человека, по городу идёт слух о нём. Мафия на слухи не влияет.</p>
<h3>День и голосование</h3><ul><li>Спорьте, обвиняйте, оправдывайтесь. О своей роли можно врать, но показывать экран нельзя.</li><li>Когда готовы больше половины, все тайно голосуют. Затем голоса открываются.</li><li>Поровну: у каждого из них есть полминуты, и вы голосуете ещё раз. Снова поровну: остаются все.</li></ul>
<h3>Если вы уехали</h3><p>Вы видите все роли и следите за игрой с палубы. Никому ничего не подсказывайте.</p>
<h3>Один телефон</h3><p>Ночью телефон идёт по кругу, и у каждого есть свой ход. На голосовании считайте до трёх и показывайте на человека все сразу.</p>
<h3>На расстоянии</h3><p>Голосовой связи в игре нет, поэтому сначала созвонитесь.</p>`];
window.Words = { ROLE, RULES };
})();
