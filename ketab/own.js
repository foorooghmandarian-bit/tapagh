/* «عینِ کتاب», the third text of a book card. His words, 26 Dec 2026: «Eynan benevis baba … man mikham bakhshaye ketab ro balad bshm eynan».
   «Ketab male khodme mikhad jahaye mohemesho bkhonam khob», «Eyne ketabo hmontoo benevis»: it shows the card's passage word for word, read out of HIS OWN file of that book, without asking him for anything: own.py opens the
   file out of his Drive in his own workbench at Composio (the sign-in of the part «لینک», the same door as in duo/give.js) and gives back the paragraphs. Where this device has no sign-in, or the book is not found, he can pick the
   file himself; then it is read here in the browser. Once he has used it, the passages of the cards that follow come by themselves.
   «Farsi bde chera english an»: it stands there in Persian, sentence by sentence (own.py's farsi(): the machine translator of his workbench, asked when he opens a card and for the one card after it); the English is behind a button.
   No text of the books is on the site: AT says where a passage begins and ends (a few words that stand only once in the book), IN which of its sentences are the tinted ones on the card (number of words and a checksum).
   Both are made by kt/own/make.py out of the card's EXACT sentences; a new set of cards needs its lines here, and a card without them simply has no «عینِ کتاب».
   «Ghesmate eyne matne ketab chera enghad toolanie? Nemishe eyne matne ketabo ro bebori hey ta mese matnaye reel e mon dar biad ama taghiresh nadi?» (28 Dec 2026): for each of a card's two reels CUT says which of the book's sentences
   stay (runs of words, by their number and a checksum), in the book's own order and without a changed word; that is what stands there first, the whole passage is behind a button. A card without a line in CUT shows the whole passage.
   CUT is made by own/cutmake.py out of a list of sentence numbers.
   What was read and translated stays on this device (IndexedDB tapagh-own, one entry per card). Where no translation comes, the English stands there and «به فارسی» under a piece opens Google Translate with that piece. */
(() => {
'use strict';
const AT = {
masks2: [['as she shared the', 'an issue that comes up in'], ['when someone asks what', 'write a list of your']],
midnight2: [['his wife put her', 'we want our teens']],
fault22: [['not just your socialization'], ['because you can skillfully', 'no matter how hard']],
priority22: [['because we often think'], ['while feeling relied on', 'one woman i interviewed told'], ['caregivers are often told']],
attention22: [['but the problem is', 'she died just as'], ['and there are always', 'ability to think about'], ['small moments in the']],
behind22: [['he was possessed by', 'the teacher referred jeff'], ['and to challenging shoulds', 'so in order to validate']],
boredom222: [['his thing was thomas'], ['in terms of specific']],
ghosted22: [['we also considered the', 'we are not sad or'], ['closeness in your relationship', 'western clinicians believed that'], ['although we may still']],
limits22: [['mad that danny took', 'when setting limits on']],
amends22: [['regret is the quintessential'], ['lost my integrity and', 'hurting others is so'], ['when we undo what', 'as is often the case']],
enough222: [['these are unquestionably the', 'that absence of a'], ['track cyclist victoria pendleton', 'perfectionism is far from'], ['we wear the mask'], ['is the most important', 'go through the anxiety']],
helper22: [['right below the boiling', 'lily is a perpetual'], ['becoming more regulated allows'], ['looking for people to', 'be curious about a']],
beneath22: [['you tell me a little', 'why learning to name']],
corner22: [['part of the reason so'], ['when i first met', 'it stung when life'], ['admitted rehan urged him'], ['as the sanitation workers did', 'have to wait for cornermen']],
repair322: [['when a doctor taps'], ['this can be true'], ['the answer is an', 'the final and most']],
disclose22: [['prior history as a', 'disclosing that you can relate when']],
alone22: [['it also occurred to'], ['we also found that aloneliness is', 'aloneliness appears to have'], ['once we have collected']],
ifonly22: [['psychologists call our thoughts', 'some might think only'], ['rumination is an avoidance']],
agenda22: [['just wish i had a', 'a mother arrives at']],
silver22: [['the athletes who finished', 'at least not all'], ['at leasts can turn']],
familiar22: [['look like red flags', 'our coping mechanisms get'], ['the very next person i dated was', 'i often joked he'], ['i had been sober', 'so this is another']],
joy22: [['or the feeling that'], ['one of the best ways to show our', 'but what if we could']],
imprint22: [['in every family we', 'the complex emotional lattice']],
overlap22: [['western clinicians believed that', 'as a concrete example'], ['one of the questions', 'grieving people often describe'], ['our need for the']],
resolved22: [['let your child know that he', 'set aside some time']],
distance22: [['emerged in part from', 'imagine it is ten']],
rescue22: [['in cases of childhood'], ['this means not saving', 'fawners have often believed']],
retired22: [['will i ever matter again?'], ['even exciting transitions can', 'to get out of your']],
horseplay22: [['many psychologists believe that', 'during the exercise where']],
drift22: [['amy wanted to call', 'amy put off calling'], ['the friend passed away', 'but drifts are more'], ['i got a message from'], ['the problem we contend', 'the lesson of closed']],
retry22: [['fail at something you', 'with every additional unfinished'], ['is the most important', 'go through the anxiety'], ['every time you get']],
footsteps22: [['sadie remembers holding her', 'see in later chapters'], ['it can keep us safe'], ['simple yet extremely helpful', 'though it may seem']],
insurance22: [['many of us view this'], ['our socialization to be the', 'feeling guilty for your success']],
unseen22: [['when i asked greg', 'researchers note we often'], ['this desire to connect', 'just as greg did']],
blank22: [['thinking about the past'], ['when we are in the throes'], ["there's an old adage", 'bring what looks like']],
agreement22: [['experience consists of their', 'just as you should'], ['rarely effective to challenge', 'i awoke in the middle']],
solitude22: [['romance is also a'], ['i have not acted', 'happens to be a raging']],
map22: [['imagine waking up thirsty', 'you are not actually'], ['our loved ones are just'], ['it requires additional time', 'keep in mind that the']],
crying22: [['they learn that their'], ['this is not to suggest'], ['tuning in to your', 'was so hard not to'], ['as you listen to']],
undone22: [['was truly as if we', 'we choose to play'], ['the lesson is plain:']],
grades22: [['we wear the mask'], ['because no matter how hard they', 'but work with your']],
silence222: [['role as both an emotional'], ['i know it sounds', 'breathe deeply and say']],
cynic22: [['most people also think', 'lawyering is a fine']],
letthem22: [['and told him the', 'he crossed his arms'], ['felt that fear a'], ['they were just living'], ['your social life is', 'let me reach out']],
mirror22: [['i went to a therapist', 'i will try again']],
firsts22: [['habituation is crucial for'], ['while people often prefer', 'this evidence suggests that']],
saturday22: [['this research helped us', 'when we surveyed a'], ['any time you make', 'hoping to make a']],
guard22: [['i believe many people are'], ['she would physically feel'], ['you are already primarily', 'the information that was'], ['one day the drill', 'maybe the next time']],
doorway22: [['so how do we make'], ['late for work and', 'given that our sense']],
advice222: [['when they have helpful', 'i replaced my usual']],
handoff22: [['some kinds of defenses', 'should this happen to']],
sabotage22: [['you may begin scanning'], ['sometimes i get scared', 'each time you delay']],
suspicion22: [['every act of trust', 'refusing to trust anyone'], ['the new contract took', 'prophecies play out all'], ['you can safely ignore'], ['a reciprocity mindset means']],
silence322: [['exactly what the person', 'and loving adult in']],
gratitude22: [['i spent so much of', 'toxic positivity also completely']],
apart22: [['it is less concerned', 'conclusion is supported by'], ['this form of habituation']],
bundling22: [['reason to worry that', 'but the most intriguing']],
movie22: [['notice the next time', 'you already know that your'], ['the research tells us', 'they cannot harm you.']],
recall22: [['roediger and karpicke were', 'when we looked under']],
detour22: [['languishing is a sense', 'when i was spinning']],
canceled22: [['role as both an emotional'], ['when someone cancels on', 'if someone i love was']],
shark22: [['imaginary shark attacks took', 'going out is a little']],
pushback222: [['matter how much you want', 'it only makes the'], ['the best way to start'], ['immediate positive rewards after', 'the most important change']],
positive22: [["don't know what to say,", 'must be so hard to']],
lying22: [['in the heart of the', 'leanora experienced such emotional'], ['knowing that dishonesty escalates', 'do not be disrespectful']],
adviser22: [['catching up with your', 'this is a key reason'], ['giving people unsolicited advice']],
control322: [['you must recognise that', 'significant contributors to the']],
nostalgia22: [['music is yet another', 'which means that our'], ['an abundance of research', 'to benefit from mental']],
secret22: [['believe that my mom', 'whether or not you']],
sorry22: [['i feel this pull', 'not going to sugarcoat']],
gossip22: [['when i find myself'], ['i moved in with seven', 'human beings are ravenous'], ['about people and their']],
signpost22: [['no one should feel', 'perfectly normal to be']],
complain22: [['recently i intervened while'], ['our desire for sympathy'], ['you keep talking about', 'lead to any relief'], ['what is really bothering', 'the goal is not to']],
habituate22: [['it might be time', 'a bit like having'], ['this form of habituation']],
memory22: [['are neither false nor'], ['our memories are not'], ['when we revisit a memory', 'our simulations show how'], ['facilitation can also occur', 'remember what it was']],
setback22: [['this is true when'], ['here of a friend of mine who shared', 'that we serve as']],
replaced22: [['whenever they laugh a', 'this practice retrains your']],
splinter22: [['now imagine an alternative', 'every time he does']],
streak22: [['it can be easy to', 'these findings highlight how']],
separate22: [['separation and individuation amount', 'you might want to revisit']],
reminder22: [['just think of the', 'the power that cues']],
wardrobe: [['exercise: take the wardrobe', 'imagine if you were fired']],
hug: [['is hugging till relaxed', 'ugging till relaxed is elegant'], ['partners whose sense of', 'if both partners continue']],
sorryyou: [['and one that dolores', 'you may not identify'], ['the next day this']],
stranger: [['adele recalls a moment'], ['i suggest that our', 'love enjoys knowing everything']],
changehim: [['the memories remind you', 'to hope that the']],
child8: [['spoke of the adaptive', 'take a closer look'], ['the problem facing dan'], ['if we lived consistently', 'comes at me with']],
narcex: [['she is talking about', 'i want you to approach']],
yesbut: [["but he doesn't have", 'the example given is'], ['it is evident that those']],
imago: [['this responsibility is not', 'many couples have a'], ['as you were collecting'], ['our powers of observation'], ['in the blank space', 'now write down a']],
chase: [['or any other impediment'], ['long shots, and lost causes'], ['your map for change']],
minutes21: [['one promising way of', 'the couples in this']],
feet: [['i asked you to guess'], ['most individuals start their'], ['we tend to turn toward', 'recently i was with']],
hes1228: [['seemingly everyone knows what', 'feeling but the stimulus'], ['inviting the feeling has', 'is the impulse that']],
delshoore1228: [['are more difficult to'], ['beginning of the session', 'the defense of displacement']],
badan1228: [["we'll refer to three", 'losing track of thoughts'], ['dissociation is a sign'], ['we step back to', 'anxiety may shift back']],
khali1228: [['imagine a woman who', 'when she said she']],
yekam1228: [['some patients will admit', 'pt: i was angry!']],
dalil1228: [['the patient describes the', 'patients use because to']],
aram1228: [['we pick the parts', 'he treated experiences he'], ['is not a supermarket']],
ashk1228: [['result of experiencing the'], ['weepiness arises as soon', 'she cannot feel her']],
khodzani1228: [['the patient may identify', 'you felt angry with']],
ghazi1228: [['patient suffering from social', 'and when you put']],
tanbih1228: [['the experience of guilt', 'to avoid facing his'], ['misunderstandings occur when we', 'normal guilt rises and']],
baba1228: [['we must clarify character', 'shall we take a']],
hamdoost1228: [['toward him for insulting', 'and so are her']],
haminam1228: [['ego syntonic refers to', 'differentiates the patient from']],
panjkhat1228: [['the patient experiences a'], ['patient see the choices', 'externalization leads her to']]
};
const IN = {
masks2: [[13, '1022zz2', 0], [2, 'bq5vtg', 1], [5, '1m09vn'], [4, '1t1fce'], [5, 'ye2xud', 3], [11, '1dagmsr', 4], [5, 'qnonc7', 5]],
midnight2: [[11, 'hs5cr5', 0], [11, '1b9urw', 1], [14, '1po4i1k', 2], [12, 'qeuhkg', 3], [14, 'apmuit', 4]],
fault22: [[11, '2mjx3c'], [1, 'ppm55w'], [9, '1xsjuu2', 1], [5, '1a6s45m', 2], [8, '13lq0j', 3], [5, '4cf1p3', 4], [6, '14op0pw', 5], [6, '16bs88a', 6], [12, '6sku2e', 7]],
priority22: [[7, '13uujxe', 0], [4, '16ig9w5', 1], [13, 'jod687', 2], [5, '1ujyltl', 3], [7, '1lcoro9', 4], [3, 'r1jllg', 6], [5, 'c9q9kw', 7]],
attention22: [[11, '10sq6i5', 0], [9, 'mwlhji', 1], [8, '1a08ema', 2], [10, 'dnjx6s', 3], [12, 'hi8w5p', 4], [11, '1gkcc8k', 5], [5, '15mrw16', 6]],
behind22: [[3, '9ieh4d', 0], [9, 'gmmskl', 1], [7, '1j3wqhr', 2], [17, 't6db0t', 3], [4, '1nrduoy', 4], [3, '1fw14pu', 5], [6, 'frvzpp', 6], [4, '12qux8k', 7]],
boredom222: [[9, 'ok0z1h', 0], [13, 't7pgzl', 1], [10, '1j39fk5', 2], [11, '1t8vk31', 3], [7, '1bpu9ji', 4], [11, '10p28l5', 5]],
ghosted22: [[6, 'm8vi3t', 0], [4, 'wgorij', 1], [11, 'gvwsdw', 2], [8, '17yjexd', 4], [11, '1t97vay', 5], [8, 'iugjd2', 6], [11, '1m2qp0v', 7], [9, 'scrw1h', 8], [11, '11s4hd2', 9]],
limits22: [[9, '1ab714a', 0], [14, '122dfb4', 1], [9, '16re8g3', 2], [12, '1tef128', 3], [11, '1xzbbpl', 4], [10, '1ab4zmu', 5]],
amends22: [[12, '13gk9ih', 0], [7, '19l35n7', 1], [11, 'vuy0el', 2], [12, 'q2zatu', 3], [14, '7df4wm', 4], [11, '1m25jj7', 6]],
enough222: [[12, '1p4q9qq', 0], [9, '1lbqt72', 1], [11, '5uhlsi', 2], [10, 'mnbrqs', 3], [13, 'ehu7k2', 4], [12, '1ws8r3', 5], [12, 'n0meya', 7]],
helper22: [[8, 'fmoxqd', 0], [6, '1k68c6l', 1], [5, 'lsmbyy', 2], [13, '10b98d1', 3], [9, '1k531y2', 4], [11, 'i3snnt', 5], [12, 'edj8rg', 6], [8, '1xuedxy', 7], [12, 'filcvy', 8], [7, 'nz7d7h', 9], [10, '1tuh1zt', 10]],
beneath22: [[11, 'qzr5l0', 0], [15, 'wqm52b', 1], [6, '1osau61', 3], [8, '3yw7do', 4], [9, 'hfpcgq', 5], [8, 'bodbz3', 6]],
corner22: [[9, '6gwpau', 0], [13, '809mm0', 1], [8, 'om1uej', 2], [5, '1qht5ol', 3], [5, 'r9xjic', 4], [9, 'jwgotb', 5], [7, '1s14quw', 6]],
repair322: [[7, '1kyjfyh', 0], [9, 'ewmefb', 1], [5, 'gtcjgo', 2], [12, '1cl6ryk', 3], [12, '1lfckev', 4], [10, '1nh75tv', 5]],
disclose22: [[7, 'f7bsin', 0], [11, 'qcmk2w', 1], [7, 'u50sr0', 2], [10, '1e4pb2s', 4], [8, '4pebyn', 5], [11, 'yq78ia', 6], [13, 'pd9kxm', 7]],
alone22: [[11, 'tfk76t', 0], [12, 'ugedl3', 1], [11, 'sd553t', 2], [13, '12c1lco', 3], [8, '1m5y23v', 4], [12, '1u2aqu', 5]],
ifonly22: [[6, '1pr2a6z', 0], [13, '5ch11j', 1], [14, '10gmf1r', 2], [9, '1nhz9oj', 3], [11, 'xa1lnv', 4], [6, '1kl14h5', 5]],
agenda22: [[10, '1977trs', 0], [11, 'g6c6mm', 1], [8, 'a6zdvj', 2], [6, '1lv3jfd', 3], [15, 'wllxs6', 4], [5, '1urycg1', 5], [9, '1bjkt09', 6]],
silver22: [[13, '15zeybn', 0], [7, 'wq8y6r', 1], [13, 'wvggwo', 2], [11, 'dag6q2', 3], [6, '140if26', 4]],
familiar22: [[13, '19xfvsk', 0], [8, '1tmg5u9', 1], [10, '1wdguw6', 2], [5, 'bdz6t6', 3], [6, 'rfvtyx', 4], [6, '1tc9msg'], [5, 'vrrlr9'], [9, '1kig0r2', 6], [6, '1lyzfak', 7], [13, '5z1uso', 8], [14, '1be4o44', 9]],
joy22: [[5, '11rx7vu', 0], [12, '1xkyg0d', 1], [8, 'dzf5tl', 2], [6, 'r01yl9', 3], [5, '1nizggg', 4], [10, 'kgelbg', 5], [8, 'o1i6x6', 7]],
imprint22: [[7, '1td9lp5', 0], [12, '1a15xz1', 1], [9, '1ahym6', 2], [6, 's0rkem', 3], [13, 'ue4tik', 5], [6, '1nk85vn', 6], [11, 'p7vuqp', 7]],
overlap22: [[14, 'so9syl', 0], [11, '1m2qp0v', 1], [9, '55vrmr', 2], [11, 'u9gyss', 3], [7, '19m4vxu', 4], [10, 'inyxhy', 5], [10, 'nj0ovm', 6]],
resolved22: [[12, 'ex1zzv', 0], [11, 'xatlje', 1], [5, 'la8ihy', 2], [4, 'e81hqc', 3], [8, '5468ru', 4], [7, 'n5e1la', 5], [13, 'gwy4cr', 6]],
distance22: [[5, '1ilpt7p'], [4, '8e5jwy'], [13, '154am98', 1], [5, '3pxjqd', 2], [11, '1bdgclu', 4], [9, '1y0szqa', 5], [8, 'ntda2x', 6], [7, 'nqiur', 7]],
rescue22: [[7, '1jwh7og', 0], [11, '1ot7mem', 1], [7, '1en6dd8', 2], [12, 'qhpfeg', 3], [15, '55w41h', 4], [10, 'dz68gs', 5], [6, 'jwpkx4', 6], [7, 'n4o7yn', 7]],
retired22: [[8, '1yjxlrg', 0], [14, '10mc5m9', 1], [11, '1jh2ren', 2], [5, '5oupir', 3], [12, '1stsouz', 4], [5, 'uf69sp', 6], [4, 'vc3dyg', 7]],
horseplay22: [[9, 'n0xj0r', 0], [6, 'zglpga', 1], [10, '244a2m', 2], [13, 'g6wezs', 3], [6, 'gsn4f5', 4], [12, '1n5mkns', 5]],
drift22: [[14, '1p1f3cf', 0], [7, 'lqk1dg'], [7, '146ktho'], [8, '197a8pb'], [5, '1o08tiu'], [10, '24zhag', 3], [13, '1wp5gta', 4], [9, '1p6onds', 5], [14, '1g4m5r5', 6], [12, '1p2juxu', 7]],
retry22: [[10, 'dhw5k0', 0], [10, '1aj72zw', 1], [5, '3pq2xe', 2], [10, '1xq6fax', 3], [7, '1okrt0t', 4], [14, '1e313wm', 5], [10, '1veiphk', 6], [11, '10ui5z5', 7], [9, '1qqc0a4', 8]],
footsteps22: [[7, '5cbtkm', 0], [5, 'lnialy'], [4, '1kix05u'], [7, '16csmgg', 2], [6, 'qrwnpn', 3], [8, '1xtyigo', 4], [10, '15flad9', 5], [11, 'i3snnt', 6], [14, '1q3eck7', 7], [8, 's3c60m', 8]],
insurance22: [[7, '3blzia', 0], [6, '435s08', 1], [8, 'basu64', 2], [8, 't8pwk5', 3], [15, '12o0jpq', 4], [9, '1igs664', 5], [14, '9erbbk', 6]],
unseen22: [[8, 'ovi7qc', 0], [8, '1syy237', 1], [3, '12pg4be', 2], [8, 'xx1ya6', 3], [9, 'lm9fkw', 4], [12, 'gmzagq', 5], [7, '9g2z99', 7]],
blank22: [[7, '1f8t53z', 0], [7, '1vgxzeb', 1], [7, '16gfdsy', 2], [12, '2jmcfx', 3], [10, '1g45nfv', 4], [7, 'qt2rn1', 5], [11, '15n3kzx', 6]],
agreement22: [[2, '1x31882', 0], [7, '1ffnuox', 1], [4, 'ez536q', 2], [5, 'fk5l7o', 3], [9, '1c97t6g', 4], [8, '1h0w055', 5]],
solitude22: [[14, '13qcxy9', 0], [10, 'vkfara', 1], [8, 'qmfi2d', 2], [8, '146no1k', 3], [11, 'p784f', 4], [9, 'z2h7cb', 5], [14, '1jlx6mg', 6]],
map22: [[11, '8ntiqs', 0], [9, '16nbeor', 1], [13, '123omiz', 2], [9, '1mnl38f', 3], [14, 'cq0g0x', 4], [10, '1cair8d', 5]],
crying22: [[7, 'qpka00', 0], [9, '1ky3d0e', 1], [7, 'v0yan2', 2], [4, '15ednfa', 3], [11, '1dacvxh', 4], [11, '182jqdc', 5], [11, '1lfvnyx', 6], [9, 'rlrzn6', 7], [5, '151wvkj', 8], [6, '1m4u64f', 9]],
undone22: [[9, '1ipplsk', 0], [8, 'vzpbhw', 1], [4, 'yzsmlr', 2], [13, '1lsk5c7', 3], [4, 'lgzgn', 4], [3, 'u0cfy3', 5], [6, 'nbcuuu', 6], [15, '1blx4li', 7], [7, '1uxhqbi', 8]],
grades22: [[10, '106lm7s', 0], [9, 'c17axg', 1], [14, '1qrgxvd', 2], [13, 'ehu7k2', 3], [6, 'arn9k0', 4], [7, '1l0a1fg', 5], [5, 'eabtpj', 6]],
silence222: [[6, 'lhmlpf', 0], [12, 'lj1bw3', 1], [15, '1tl8bay', 2], [8, 'c1z9uk', 3], [7, '10i8u88', 4], [11, 'gt095g', 5], [5, 'q3k5lc', 6]],
cynic22: [[6, '1h1r2io', 0], [11, 'rp28ih', 1], [10, 'oaj0d1', 2], [14, 'rfbrlz', 3], [10, '95ulzc', 4]],
letthem22: [[8, 'mx0eas', 0], [9, 'ku1ylr', 1], [5, '16wmiw0', 2], [7, '17449f7', 3], [6, '1wim2bo', 4], [6, '16jdsre', 5], [11, '1c8srt4', 6], [9, 'yelrxv', 7]],
mirror22: [[6, 'sojqjt', 0], [6, '1crk5bl', 1], [12, '11fwo6l', 2], [7, 'qge6gl', 3], [5, 'yhziei', 4], [12, '1otie58', 5], [9, '14dstgc', 6], [10, 'yeqjwf', 7]],
firsts22: [[7, 'y3nffc', 0], [11, '1xdoxjt', 1], [13, 'l8b9ug', 2], [5, 'qndg1r', 3], [11, 'iw7nh4', 4], [7, '1lucuxu', 5]],
saturday22: [[13, 'dn1eiu', 0], [14, '1c3lw2r', 1], [7, 'chx2z4', 2], [9, 'c42exb', 3], [8, '5urix', 4], [5, '42lo18', 5], [7, 's6w1yv', 7]],
guard22: [[8, '1a1nszq', 0], [14, '1x2so28', 1], [14, '1adz9ty', 2], [7, '1s1fpog', 3], [12, '15kii92', 4], [7, '2sdnqr', 5], [5, '1965s8k', 6]],
doorway22: [[9, '10o2gap', 0], [5, 'ml9hmh', 1], [13, 'uw21ui', 2], [6, '1mwy82j', 3], [12, 'wi2jhe', 4], [6, '1nzpib3', 5], [3, '18fikaj', 6]],
advice222: [[7, '1ru63zu', 0], [9, 'p2y9w9', 1], [10, 'a2jvdg', 2], [12, '1fxqf6q', 3], [11, '1aou986', 4], [5, '9eky2l', 5]],
handoff22: [[8, 'd1yy8f', 0], [9, 'hmpefm', 1], [14, 'ypz051', 2], [9, 'ulkeic', 3], [10, 'rvthsz', 4], [12, 'kgt7ge', 5], [13, 'li1a0c', 6]],
sabotage22: [[7, '1mhendb', 0], [5, '4nu144', 1], [15, '1htul6c', 2], [8, 'cu784o', 3], [6, '113u5ng', 4], [11, '1eya3n7', 5], [6, '18hfewe', 6], [6, '6fd2xw', 7]],
suspicion22: [[8, 'bvykeg', 0], [9, 'q3fa8j', 1], [8, '1fbyul1', 2], [6, 'f6r3xi'], [4, '16xyiwm'], [12, 'nfgouu', 4], [6, 'c7qqxr', 5], [12, '1r42gi1', 6]],
silence322: [[8, '1meotzv', 0], [9, 'zxsuh5', 1], [8, 'mmdh2j', 2], [14, 'y5m6bs', 3], [11, 'o9dei3', 4], [12, '1vzl4d3', 5]],
gratitude22: [[8, '1oykamc', 0], [12, 'r751zk', 1], [9, '1ka7pay', 2], [5, '10ezdv', 3], [6, '149oqiq', 5], [8, '1f5ob49', 6]],
apart22: [[3, '14zfo0o', 0], [8, '1ck4twk', 1], [6, 'z3jxge', 2], [6, 'c1r8w9', 3], [13, 'y121mr', 4], [9, 'j8qcw8', 6]],
bundling22: [[7, 'tfppvn', 0], [11, '1988kti', 1], [10, 'ryyxdb', 2], [6, 'rb5chm', 3], [8, 'iz2b5q', 4], [8, '1wjpver'], [4, '1p78cxm']],
movie22: [[9, '1m1ertq', 0], [12, 'ane5l4', 1], [10, 'nvh2t7', 2], [12, '6ftvnu', 3], [14, '818gs5', 4], [4, '197gbmv', 5], [10, '5dwal0', 6]],
recall22: [[8, 'bw819j', 0], [8, '1m4pcg8', 1], [9, '1j8ih6', 2], [11, 'blrr6j', 3], [4, 'pzaydk', 4], [8, '1cbga62', 5]],
detour22: [[6, 'cu07bm', 0], [6, 'kl1yxz', 1], [5, '1puj6r1', 2], [16, 'au3pvh', 3], [5, '16ckj2s', 4], [10, '4ifo1x', 5]],
canceled22: [[10, '1b6hd50', 0], [6, '1t1og2d', 1], [6, 'f8gio3', 2], [8, 'p7ayk0', 3], [11, '1iec2oi', 4], [13, '1lz80np', 5], [13, '1pks5wb', 6]],
shark22: [[7, '92gq1m', 0], [10, '18k4a25', 1], [10, '11u4am6', 2], [8, '1oze51', 3], [9, '13ybblh', 4], [4, '6lwkt4', 5]],
pushback222: [[11, '17uuezv', 0], [10, '6r9e1y', 1], [8, '13u0v1s', 2], [9, '1mcmqsl', 3], [13, 'jmktpr', 5], [14, '12lwlo2', 6]],
positive22: [[13, '1jq9rby', 0], [3, 'xl8tmj', 1], [14, '1sacmj9', 2], [14, 'n77i0u', 3], [13, 'wtl1kb', 4], [5, '1n68j8c', 5]],
lying22: [[14, 'acr6rb', 0], [14, 'b1wb1u', 1], [6, 'v2iayk', 2], [6, '1o6ankw', 3], [9, '138hxu8', 4], [7, '160b9bx', 5], [9, 'td95gn', 6], [5, 'wfu1ms', 7], [5, 'zrpbao', 8], [4, 'rbsrr9', 9]],
adviser22: [[8, '185fgb0', 0], [15, 'cr1fid', 1], [6, 'a1y44y', 2], [6, 't2couj'], [6, '1bq3t6y'], [7, '1bufd26', 4], [10, '1wbm1kx', 5], [15, '1fvy3dv', 6], [6, '164hjow', 7]],
control322: [[11, '1fsl39z', 0], [7, '8ogqnl', 1], [8, 'llrxan', 2], [8, '58dj64', 3], [10, '1d9b49f', 4], [7, '3kk5t6', 5], [10, '1t37ri5', 6]],
nostalgia22: [[11, '1s7366p', 0], [9, '4ssnth', 1], [9, 'obxg20', 2], [13, 'aj26ws', 3], [13, '1nxsora', 4], [10, 'yx9fs6', 5], [9, '16fjq2e', 6]],
secret22: [[16, 'jg774f', 0], [12, '3ggw4u', 1], [9, '7c0mdl', 2], [11, '1j88tfp', 3], [7, 'zh2ht4'], [9, 'oqzzvs'], [12, '1wmeddf', 5], [7, '153z92a', 6]],
sorry22: [[9, 'dz1r3j', 0], [13, 'a1hk2e', 1], [14, '1ul0jeu', 2], [4, '125sjbw', 3], [5, '1uzybzu', 4], [11, 'uykcev', 5], [9, 'qa09lq', 6]],
gossip22: [[13, 'p60o6z', 0], [12, '1s0jfnm', 1], [7, '1scvron', 2], [5, '1in5tw1', 3], [7, 'xv183t', 4], [6, 'yf9hu6', 5], [7, 'xtxsh8', 6]],
signpost22: [[8, 'vifb9', 0], [8, '187218t', 1], [13, 'gyt8lz', 2], [15, 'lof13q', 3], [14, '1a8qao', 4], [12, '1ax1cic', 5], [10, '1iozra5', 6]],
complain22: [[12, '1p9krv6', 0], [5, 'l4c7tf', 1], [10, '1te6139', 2], [8, '23gihp', 3], [10, 'lafhfy', 4], [6, '1wfusm3', 5], [8, 'gi0kpx', 6], [12, 'aph9gv', 7]],
habituate22: [[7, '1bq71i4', 0], [10, '17hr5u5', 1], [9, '75lk9', 2], [12, 'hrty3w', 3], [14, '1gsm57p', 4], [14, '1l6h0cl', 5], [7, '6mijk0', 6], [10, 'cyuwwr', 7]],
memory22: [[14, '1ysnggj', 0], [11, '1p8jxuu', 1], [11, 'wqru7y', 2], [14, 'qmn5d3', 3], [5, '12c3uq5', 4], [9, '1r6emew', 5], [11, 'yghtbg', 6]],
setback22: [[5, 'hjkly4'], [9, 'jmmp5f'], [9, '188no3w', 1], [3, 'ch0l9a', 2], [5, '19oocmh'], [9, '1ax6yz4'], [4, '1p1n9c', 4], [11, 's02m96', 5], [14, 'sknqcc', 6], [8, '11s4do7', 7]],
replaced22: [[10, '1i6ybug', 0], [14, '1xep1xx', 1], [10, 'j487ar', 2], [7, 'jjrdia', 3], [6, 'mnebco', 4], [14, 'nvuvr4', 5], [17, '1z0ic59', 6], [6, 'f89v4b', 7]],
splinter22: [[12, 'ytck3v', 0], [7, '1ih7mpb', 1], [9, 'ln2vu3', 2], [13, '2nb46o', 3], [9, 't7qmq0', 4], [9, 've379a', 5], [10, 'ks4jtc', 6]],
streak22: [[7, 'ehu7ow', 0], [7, '1vppnpy', 1], [8, '8qof36', 2], [12, 'ziz917', 3], [6, 'nmpu3z', 4], [7, 'tyn3lr', 5]],
separate22: [[10, 'xj4bfc', 0], [11, 'mp07sp', 1], [5, '135s818', 2], [7, '4d5vvl', 3], [12, '1mrc6j6', 4], [9, '1c8bqbt', 5], [6, 'v09xtu', 6]],
reminder22: [[6, '15eofek', 0], [5, '13jbd1i', 1], [5, '17ixua9', 2], [7, 'n21ugm', 3], [11, 'f72tt6', 4], [13, '1as9zfz', 5]],
wardrobe: [[7, 'g41emk', 0], [11, 'po7c0w', 1], [11, '1ks33mf', 2], [4, '1t6q3ox', 3], [5, '1kqgj5p', 4], [11, '3pv0b3', 5]],
hug: [[6, 'aljpt1'], [5, 'b24cwe'], [12, '1f9w89y', 1], [12, '5th0k', 2], [11, 'o02afk', 3], [6, '1l2ls3y', 5], [3, '6dvgy1', 6], [7, '1kblkgg', 7], [13, '1ayxgkn', 8]],
sorryyou: [[9, '15m5sah', 0], [5, '1cb14st', 1], [12, 'abhv3s', 2], [10, '1inssxn', 4], [8, 'lv7xmf', 5], [8, '1kn9de8', 6], [10, '1mqey9i', 7]],
stranger: [[9, '13t3rod', 0], [9, '1tf37sy', 1], [3, '14zfo0o', 2], [8, '1obrkma', 3], [11, '8z8s51', 4], [6, '1yp4xeo', 5], [6, '1jn1e7k', 6]],
changehim: [[14, '1au13tx', 0], [8, '141sigs'], [5, 'z8eqn0'], [6, 'ymen65', 2], [10, 'tqin17', 3], [7, '1m87mrl', 4], [3, '19qkoep', 5]],
child8: [[6, '1rsuhvt', 0], [4, 'xj7s46', 1], [7, '1h9owdd', 2], [8, 'vqe2on', 3], [8, '1715ysv', 5], [8, '8ebfnj', 6], [11, '10tyqss', 7]],
narcex: [[7, '1ppvvqu', 0], [10, 'xrd288', 1], [8, 'eqapvo', 2], [8, 'zx6e6q', 4], [9, '14jvr7z', 5], [8, '14qu5a0', 7], [8, 'jat42h', 8]],
yesbut: [[14, 'pkm3hw', 0], [13, '1tdz531', 1], [7, 'pw552g', 2], [8, '1whzlgu', 3], [5, '1nadqaa', 5], [4, 'ejs95x', 6]],
imago: [[7, '1fx4p6h', 0], [12, '1677kw4', 1], [7, '15youoh', 2], [14, 'ub266r', 3], [11, 'gqptfv', 4], [12, 'kixdhy', 6]],
chase: [[13, '1n81h2w', 0], [9, '39viuo', 1], [12, '1dxihav', 2], [13, 'hhj8ym', 3], [8, '1sw1iuq', 4], [5, '150fu5r', 5], [5, '1ppttc3', 7]],
minutes21: [[11, 'yilcm3', 0], [13, 'ni1400', 1], [9, 'khyiry', 2], [5, 'wtufdv', 3], [7, 'hp790e', 4], [7, '6itv1t', 5]],
feet: [[5, '1bbbur3', 0], [7, '37zgxs', 1], [10, '1kpbsuu', 2], [11, '1ffsdrt', 4], [8, '1hjndz1', 5], [7, 'l76un', 6], [9, '1q53rbj', 7]]
};
const PDF = ['chase'];   // his copy of these is a PDF: the card gives the words to search for in it
const BOOK = {masks2: 0, midnight2: 1, fault22: 2, priority22: 3, attention22: 4, behind22: 5, boredom222: 6, ghosted22: 7, limits22: 8, amends22: 9, enough222: 10, helper22: 0, beneath22: 2, corner22: 3, repair322: 4, disclose22: 5, alone22: 6, ifonly22: 7, agenda22: 8, silver22: 9, familiar22: 0, joy22: 3, imprint22: 4, overlap22: 7, resolved22: 8, distance22: 9, rescue22: 0, retired22: 3, horseplay22: 8, drift22: 9, retry22: 10, footsteps22: 0, insurance22: 2, unseen22: 3, blank22: 4, agreement22: 5, solitude22: 6, map22: 7, crying22: 8, undone22: 9, grades22: 10, silence222: 11, cynic22: 12, letthem22: 13, mirror22: 14, firsts22: 15, saturday22: 16, guard22: 17, doorway22: 18, advice222: 19, handoff22: 1, sabotage22: 11, suspicion22: 12, silence322: 13, gratitude22: 14, apart22: 15, bundling22: 16, movie22: 17, recall22: 18, detour22: 19, canceled22: 11, shark22: 12, pushback222: 13, positive22: 14, lying22: 15, adviser22: 16, control322: 17, nostalgia22: 18, secret22: 1, sorry22: 11, gossip22: 12, signpost22: 13, complain22: 14, habituate22: 15, memory22: 18, setback22: 1, replaced22: 11, splinter22: 15, streak22: 16, separate22: 1, reminder22: 16, wardrobe: 20, hug: 21, sorryyou: 22, stranger: 23, changehim: 24, child8: 25, narcex: 26, yesbut: 27, imago: 28, chase: 29, minutes21: 30, feet: 31, hes1228: 32, delshoore1228: 32, badan1228: 32, khali1228: 24, yekam1228: 32, dalil1228: 32, aram1228: 24, ashk1228: 32, khodzani1228: 32, ghazi1228: 32, tanbih1228: 32, baba1228: 32, hamdoost1228: 32, haminam1228: 32, panjkhat1228: 32};   // which book a card is from
const CUT = {
crying22: [[[[53,'1uj61pj']],[[42,'sv7e8a']]], [[[85,'ct8t0c']],[[23,'1tfc2ly'],[62,'1pbcdby']]]],
silence222: [[[[26,'cgqrp7']],[[106,'11zr4cl']]], [[[46,'1jrduil']],[[5,'15ssgog']],[[5,'1dgf7mg']],[[5,'kajdq7']],[[5,'1xh64u4']],[[5,'ll9we9']],[[32,'13ckp75'],[18,'o0p8j8']],[[28,'1tznpi9'],[27,'1ud0z1s']]]],
saturday22: [[[[27,'1fougmn']],[[37,'1xa67an']],[[34,'lnj1o9']]], [[[23,'1656x']],[[30,'w4mwv8']],[[62,'p6uud2'],[9,'14rh9d5']],[[72,'1ywwohd']]]],
sabotage22: [[[[23,'17cnwe0']],[[78,'1ald7xp']],[[14,'l7buuk'],[31,'13zqc2u']]], [[[46,'1p0ttnb']],[[19,'1xm0653']],[[33,'12y2qw2']],[[40,'t49e4v'],[35,'1oy8jgb']]]],
silence322: [[[[44,'1pc4f5t']],[[65,'q05vse']],[[43,'1ldu35w']]], [[[69,'tm4qc4']],[[33,'ucti9t']],[[62,'g4aktc']]]],
pushback222: [[[[83,'hdbrc8']],[[49,'1w6vgf']]], [[[38,'3t8a4f']],[[36,'wajqje'],[34,'1u6a89l']],[[33,'1snm4b0']]]],
sorryyou: [[[[29,'76gyo7']],[[17,'1tkfruu']],[[98,'121jxt5']]], [[[20,'143ez20']],[[20,'32lxnm']],[[114,'1si9ett']]]],
changehim: [[[[36,'xjfrmf']],[[13,'swe9xd']],[[13,'1sjjlty']],[[14,'1b6oua9']],[[5,'140a2cm']],[[5,'13b5f4x']],[[6,'ymen65']],[[10,'1qh22we']],[[13,'2iy9yp']]], [[[9,'ji35oo']],[[12,'1cvxwos']],[[4,'16lyh6v']],[[48,'153r8qm']],[[8,'my25zq']],[[43,'1g1xk32']]]],
minutes21: [[[[90,'p91oap']],[[27,'t5qhn9']]], [[[51,'19o7yf5']],[[68,'1nk9l4v']],[[23,'lfg45h'],[15,'11r37rx']]]],
suspicion22: [[[[51,'1owoi6']],[[17,'o5dg83'],[12,'jf1084'],[17,'11ihnhy']],[[34,'3td7cf']]], [[[41,'19826tr']],[[32,'uj2kvq'],[23,'1o4l89c']],[[52,'ggcq78']],[[20,'8osu33']]]],
child8: [[[[43,'zvfovj']],[[18,'36ujrq']],[[56,'19pwtv2']],[[13,'el6vxc']]], [[[57,'6zh16a']],[[80,'zuamye'],[50,'kvbqya']]]],
movie22: [[[[36,'1xegq9r']],[[18,'1nkfjkb']],[[21,'1a6l6y3']],[[9,'1uea8ix']],[[52,'ugb3oy']]], [[[28,'5re16c']],[[10,'1jwywgu'],[42,'11cy9vf']],[[19,'i6rvgf'],[11,'my84do'],[13,'11k3ben']],[[17,'2h4o5c'],[19,'myylap'],[4,'197gbmv']]]],
narcex: [[[[18,'1mc2kze'],[10,'xrd288'],[17,'8lnpqu']],[[64,'1l11x6r'],[26,'1ubam3t']]], [[[37,'qiu0s4'],[47,'1fwq0j9']],[[21,'1u8x4ye'],[66,'11f2bgq']]]],
adviser22: [[[[113,'1qe7z47']],[[8,'185fgb0']]], [[[56,'17sr13f']],[[32,'5f2d5t'],[14,'63p421'],[13,'103p0bh']],[[25,'gdkhhb']],[[17,'ph8b1z']]]],
wardrobe: [[[[62,'nvw0x9']],[[24,'1adgola']],[[36,'103ixw4']],[[18,'1wlqewx']]], [[[22,'16bsahj']],[[5,'85ecr9'],[56,'rqmwll']],[[23,'je2k7o']],[[66,'i0oi1p']]]],
retired22: [[[[5,'5oupir']],[[137,'v81t2g']]], [[[102,'gux2ho']],[[49,'ba2zjn']]]],
midnight2: [[[[113,'1kjb08h']]], [[[32,'1msfrx3']],[[40,'1tua0uc'],[28,'1271u4w'],[20,'1d9c48v']],[[35,'1ipjdkr']]]],
handoff22: [[[[34,'1tcsics']],[[96,'16djdx5']]], [[[54,'16vhc3x']],[[53,'olcz50']],[[53,'1y0yli1']]]],
secret22: [[[[21,'ugl99t']],[[21,'1c09394']],[[25,'km02j2']],[[48,'1np8kkm']]], [[[55,'1v9md59']],[[36,'1w263f3']],[[80,'ozp6il']]]],
setback22: [[[[108,'1wciru5']],[[45,'m1o5e3']]], [[[52,'1rxlots']],[[25,'shbibz']],[[98,'1iwfaky']]]],
separate22: [[[[70,'11mu5ep']],[[53,'1ro78ik']]], [[[18,'8npesk']],[[40,'1mdu9sf']],[[72,'1cjhftk']],[[32,'17ktvu8']]]],
fault22: [[[[46,'15nfedy']],[[22,'hqwn0z'],[45,'n7krus']],[[34,'17m4pt5']]], [[[36,'vio3z6'],[27,'z0dz9i']],[[100,'n76tto']]]],
beneath22: [[[[49,'1bgowf']],[[38,'i9hom5'],[20,'1kairkj']],[[25,'sztcff']]], [[[17,'8776ig']],[[10,'rz6t6d']],[[54,'6bltkr']],[[17,'b8ad7r']],[[19,'1svwbag']],[[18,'1t6dzx3'],[18,'1bgy4wg']]]],
insurance22: [[[[17,'txgno8'],[63,'yh21ec']],[[67,'16cwibk']]], [[[104,'19qfiek']],[[42,'1jg1bms']]]],
attention22: [[[[80,'ew8tim'],[12,'hi8w5p']],[[23,'1k60993']]], [[[34,'8krwgb']],[[48,'1dajd6m']],[[20,'1fk53z8']],[[34,'ljm9p8']],[[24,'17hdcp2']],[[8,'1a08ema']]]],
imprint22: [[[[38,'1fzcc5u']],[[80,'1n0ppz2']]], [[[24,'h5nmqy']],[[9,'1rq4zf0'],[18,'yqcix5']],[[85,'1s79me0']],[[23,'1relpcj']]]],
limits22: [[[[20,'1wdhkxe']],[[73,'1oeue95']],[[31,'1l59i71']]], [[[34,'1e947o5']],[[46,'1jekkg']],[[27,'okyhd3']],[[22,'8y0uc8'],[13,'1qo2n0e']]]],
agenda22: [[[[10,'15pxhb5']],[[8,'zyj55h']],[[45,'1vkktpj'],[28,'8ay9n4']],[[39,'mhsnjp']]], [[[20,'1azubds'],[17,'eatk31']],[[54,'79tgi8']],[[29,'gqgzur']],[[36,'10t61pp']]]],
horseplay22: [[[[70,'1k45ijm']],[[77,'yuwk0b']]], [[[15,'1uwdwzl'],[30,'b8uisx']],[[37,'1au5j4m']],[[32,'1jiml2n'],[39,'dw3q8x']]]],
boredom222: [[[[91,'lb3e7h']],[[26,'1vwzjmc']]], [[[99,'im11t5']]]],
resolved22: [[[[25,'1yary5n'],[16,'1nvpkfn']],[[105,'1eqlwpi']]], [[[32,'sy0yiy'],[19,'em5i5k'],[22,'1y0iscf']],[[60,'m0y8pj']],[[21,'i2ujws']]]],
alone22: [[[[39,'xqknjf']],[[18,'q7ch2b']],[[20,'qd4grd']],[[52,'15qou73']]], [[[12,'1u2aqu']],[[36,'5oggzx']],[[64,'1cml0of']]]],
behind22: [[[[139,'1yaltp3']]], [[[37,'17q3djm']],[[88,'1nivc57'],[20,'1hbjgi5']],[[37,'6wb7bl']]]],
grades22: [[[[13,'ehu7k2']],[[83,'eyosva']],[[36,'13wmkid']]], [[[11,'5tbuh2']],[[29,'9opzhw']],[[103,'hrzjm8']]]],
priority22: [[[[69,'1gkqjnd']],[[51,'1sfv472']]], [[[11,'1lqtvas'],[63,'hshqn7']],[[78,'1yo45vm']]]],
joy22: [[[[54,'hu3xi3']],[[51,'15wjahc']]], [[[52,'1a68fbl'],[34,'w3rlas']],[[15,'n85d2b'],[2,'1mszdpr']],[[43,'4nkm0u']],[[25,'19kby1y']]]],
masks2: [[[[10,'ie43sq']],[[11,'ymvj0o']],[[44,'y3w89']],[[29,'asa02j']],[[38,'1e39cp9']],[[11,'8s7tht']]], [[[36,'1aqmvjw']],[[33,'mobqwq']],[[53,'1vf74av']]]],
rescue22: [[[[79,'p3vl6e']],[[41,'16n5qhb'],[34,'1tj0rqi']]], [[[36,'s4o63z']],[[41,'1ll3vtj']],[[27,'1uiay0']],[[10,'srnv59'],[19,'k6s05l']]]],
helper22: [[[[86,'86jssd']],[[60,'ilwhxq']]], [[[23,'osae43'],[34,'1dhpw71']],[[46,'1vl0nab']],[[10,'1tuh1zt']],[[43,'15xj9cx']]]],
familiar22: [[[[20,'18rwujr']],[[6,'rfvtyx']],[[87,'ivnrn7']]], [[[64,'2wy0zz']],[[22,'o90q1r'],[27,'5078j']],[[29,'172owp1']]]],
repair322: [[[[67,'5kda0k']],[[38,'1otagt5']],[[42,'7f3857']]], [[[96,'1keh23d']],[[12,'e1jstp'],[46,'1y0b3ah']]]],
unseen22: [[[[47,'1kto6bh'],[8,'ovi7qc'],[37,'1rjchgk']],[[34,'comrtr'],[12,'x7e6vt']]], [[[30,'aoc8ld'],[17,'iq86y4']],[[75,'s18qkm']],[[19,'1my6brr'],[34,'hkat51']]]],
footsteps22: [[[[38,'1cz7xm8']],[[50,'11rw808']],[[19,'1qydfgd']],[[31,'5arxbs']]], [[[48,'1kfibrh']],[[37,'nb3uwk'],[12,'1sjfcwv']],[[38,'m2s6oy']],[[14,'1i501rd']]]],
blank22: [[[[124,'htx6k6']],[[13,'1vg76ct']]], [[[14,'1jkmdx5'],[20,'11diaf6']],[[59,'x6dbvf']],[[17,'1oxeha3'],[21,'195vsy0']],[[25,'6cb4r6']]]],
solitude22: [[[[34,'1jrkawx']],[[52,'qxjjvh']],[[65,'1hbnvqr']]], [[[79,'spvtx8']],[[56,'1gg5qqe']],[[39,'u6p37']]]],
disclose22: [[[[64,'5lj7dm']],[[55,'1jw511b']]], [[[47,'waqml3']],[[43,'533q31']],[[41,'uts0m7']],[[13,'pd9kxm']]]],
agreement22: [[[[14,'1qzrqho']],[[51,'v19gmc']],[[45,'3z7hu0']]], [[[59,'alwe67']],[[33,'iz72yz']],[[18,'anum8e']],[[10,'1vxz2xo'],[33,'1k550a4']]]],
canceled22: [[[[32,'17vgsca']],[[86,'1t5wbo1']],[[26,'1hdf4fk']]], [[[20,'vynef0']],[[20,'cfj8mp']],[[21,'1ulx0x7']],[[35,'194dlgo']],[[9,'18ksbrx'],[8,'19yzo7d'],[10,'1li3ltj'],[13,'1pks5wb']]]],
replaced22: [[[[35,'54tcjk']],[[32,'2dkujq'],[33,'7ujdy6']],[[25,'1c1vr0u']]], [[[17,'10es8yl'],[6,'mnebco'],[4,'1cgvbg8',1]],[[8,'15uabrn'],[14,'1xep1xx'],[14,'nvuvr4']],[[12,'542u00'],[17,'1z0ic59'],[19,'2t5987']],[[35,'1je8151']]]],
positive22: [[[[21,'6krryk']],[[13,'1jq9rby']],[[14,'n77i0u']],[[14,'1nfml3t']],[[9,'y2421z']],[[21,'lv60dr']],[[52,'c7zboi']]], [[[8,'1jk6b77'],[35,'11jvpy4']],[[11,'5w8wbu']],[[5,'1vrnpsj',1],[3,'xl8tmj'],[14,'1sacmj9'],[10,'1hcwau7'],[7,'1dy5d8y'],[9,'tlugxz'],[5,'1n68j8c']]]],
letthem22: [[[[31,'mgiavp']],[[4,'t47x77']],[[13,'1a7nli0']],[[13,'12c8cbh']],[[69,'oqxz5m']]], [[[50,'1um08bh']],[[11,'1c8srt4']],[[20,'n64pb'],[19,'zpwiyv']],[[32,'8rjwws']]]],
yesbut: [[[[8,'12px3on']],[[10,'gawhzp']],[[11,'aphcuh']],[[12,'twa12p']],[[8,'hnhasy']],[[15,'4j5fum']],[[9,'gnvaie']],[[9,'f86ezo']],[[45,'1sjqlyt']],[[14,'pkm3hw']]], [[[11,'ybndrt']],[[33,'1l7paod']],[[12,'c5snaf'],[17,'16jctfc']],[[21,'j55v4j']],[[31,'8f8h66']]]],
corner22: [[[[75,'zl0kgj']],[[74,'1s1dld4']]], [[[17,'1ac2na9']],[[39,'21psjg']],[[37,'1gimhsj']],[[19,'a34yok'],[36,'1wdgqla']]]],
silver22: [[[[13,'wvggwo'],[24,'44ov2z']],[[17,'1dg4t58']],[[24,'1gnsy8q']],[[48,'1tj00gx']]], [[[52,'rjeybl']],[[38,'150y1kf']],[[57,'19szpun'],[11,'1iookdr']]]],
enough222: [[[[71,'su58u1']],[[39,'10butma']],[[23,'a537r4']]], [[[74,'dhbkqj']],[[15,'4muyhj']],[[55,'1ehqyam']],[[13,'1lyabya']],[[13,'me7ew9']]]],
retry22: [[[[60,'1grls7v']],[[24,'j3kolr']],[[29,'bt2eqi']],[[26,'kcglca']]], [[[55,'1ehqyam']],[[13,'1lyabya']],[[62,'1y9dfcf']],[[17,'t7lzn1']]]],
signpost22: [[[[39,'177ygsl']],[[34,'ftn5tp']],[[44,'19el83']],[[34,'9xza3c']]], [[[32,'11qutq7']],[[24,'1yxdmhm']],[[12,'v0eeme']],[[14,'1a8qao'],[19,'f1buag']],[[30,'du36uh']],[[10,'1iozra5']]]],
streak22: [[[[94,'1acm2uc']],[[31,'117hlpp']]], [[[32,'7tgo5d']],[[72,'14fw027'],[6,'nmpu3z']],[[19,'1wtj3m1']]]],
advice222: [[[[12,'1i4wky1']],[[12,'1ldihq1']],[[42,'17swbg0']],[[33,'zjvhtb']],[[19,'ot1ozr']]], [[[14,'13173hn']],[[66,'16eeuua']],[[41,'fl9hh4'],[8,'1vn6nqf']]]],
detour22: [[[[8,'biyzy5'],[44,'3ijk46']],[[55,'1nb7lgw']]], [[[16,'1984t93'],[39,'1on4bn3']],[[29,'m26t3n'],[14,'ykkaeh'],[19,'w0sn72']],[[27,'rvso7']]]],
bundling22: [[[[54,'15u3jga']],[[21,'1uay61a'],[28,'1vbfigg']],[[50,'1mljgsq']]], [[[91,'vxkif0']],[[26,'1ka6lpm']],[[14,'i4o636']]]],
reminder22: [[[[43,'1mtfks1']],[[46,'gnooel']],[[40,'svczx4']]], [[[37,'p14wl'],[5,'1u6nc8l']],[[43,'rj72eu']],[[50,'u36z41']],[[20,'1x3ioz4']],[[13,'1as9zfz']]]],
ghosted22: [[[[100,'18tc58r']],[[35,'vws8o']]], [[[18,'8pxdbr']],[[73,'1ktsh2t']],[[25,'1kbxm6x'],[24,'1jjgkp2']],[[25,'1gyz6kg']]]],
ifonly22: [[[[53,'1npt13c']],[[29,'bvs664']],[[21,'185txw6'],[24,'1hc6z8o']]], [[[43,'1372c1o']],[[40,'8srxzz']],[[60,'12qwkny']]]],
overlap22: [[[[39,'15fg6q6'],[23,'12as9ph']],[[55,'e7xps9']],[[17,'qg6w8n']]], [[[77,'txnlhr']],[[69,'sth13e']]]],
amends22: [[[[68,'1dlg7sh']],[[10,'zr9nut'],[29,'1rdcir7']],[[9,'1ex4unk'],[30,'u4ytft']]], [[[46,'10bdgw']],[[74,'10yo6n7']],[[12,'wydqum']],[[6,'1igimeh'],[35,'elepak']]]],
undone22: [[[[25,'1ge4uku']],[[31,'hun2lh']],[[7,'o369jt']],[[9,'1k31zeg']],[[41,'1ev0ger']],[[31,'21nxvh']]], [[[39,'1vbahdu']],[[49,'gcifqh']],[[19,'1ob9rr8']]]],
drift22: [[[[21,'pdnts5']],[[32,'1o0dx0s']],[[9,'54d5qi'],[12,'1fl0ua6']],[[9,'1p6onds']],[[45,'1pqgetu']]], [[[46,'161adqy']],[[30,'12zrx6v']],[[12,'5haurc']],[[42,'1x9xbcd']],[[26,'td7efm']]]],
mirror22: [[[[43,'1rosl4q']],[[72,'1oez6c5']],[[36,'1yxn14o']]], [[[13,'1fd45yh']],[[36,'1h571c0']],[[6,'1h77flu'],[14,'1rxombj'],[11,'hsssrw']],[[22,'pq4h29']],[[9,'1qk5ytl']],[[6,'1crk5bl']],[[10,'1ngap9z']],[[12,'8tq9vt']],[[12,'11fwo6l']]]],
map22: [[[[64,'189uyw2'],[10,'4liy7n']],[[66,'liz39l']]], [[[123,'1yttcy1']],[[38,'146t6gs']]]],
distance22: [[[[40,'yol0co']],[[37,'fhnzsg']],[[41,'11jku6g']]], [[[73,'146y5lp']],[[42,'112pfi3']],[[25,'a4s8sd']]]],
gratitude22: [[[[36,'1tu82wy']],[[49,'k93fil']],[[14,'d3ekqa']],[[51,'4d5fp2']]], [[[34,'1mcozfb']],[[55,'xp1ajt']],[[75,'10tnub2']]]],
sorry22: [[[[28,'1kkgjgk']],[[48,'ugxepj']],[[45,'1opv74m']]], [[[19,'xfccme'],[5,'1uzybzu'],[18,'1fiwafi']],[[10,'9l7rle'],[11,'uykcev'],[18,'1adqcek']],[[31,'3c203x']],[[34,'1ynuwhy']]]],
complain22: [[[[33,'cixm42']],[[20,'nxaqvy'],[3,'1ra42gk'],[39,'s7nv7l']],[[20,'1l8h3fv'],[12,'1p9krv6']]], [[[9,'1idw42z']],[[3,'p0u1i1'],[10,'1qp8at1'],[6,'1yc2iw3'],[6,'1o5p0tp'],[6,'1ehq0ev'],[4,'50chkh']],[[39,'1ondvez']],[[16,'1wpgq1z']],[[8,'q1l9y3']],[[16,'1vim23w']]]],
gossip22: [[[[51,'3zbw47']],[[67,'1ynsoap']],[[31,'bwwrix']]], [[[43,'1asdjj9']],[[48,'fgcdvw']],[[62,'2e7tgh']]]],
guard22: [[[[24,'1evulr4']],[[46,'15n12us']],[[14,'3izj2y']],[[18,'wtkq5o']]], [[[55,'1ilkg4v']],[[20,'2w4x7a']],[[16,'1683hv1'],[24,'7ulwd3']],[[11,'1t3ojdh']],[[36,'ng3rqn']]]],
control322: [[[[8,'58dj64']],[[39,'tjhi6e']],[[53,'do5rsp']],[[11,'1nvhpq8'],[11,'1fsl39z']],[[17,'je73dh']]], [[[40,'lj5adr']],[[42,'12oyr77']],[[36,'beq0eq']],[[23,'lkn8h2']]]],
imago: [[[[25,'14g9o96']],[[99,'zijnq6']]], [[[64,'1v2bly5']],[[33,'bybp5']],[[15,'m48l6s']],[[15,'10zl92']]]],
lying22: [[[[38,'56xbt1']],[[15,'1vxp05q'],[34,'1vulj12']],[[14,'kp4qyr']],[[28,'1v6tq53']]], [[[25,'4xeqsp'],[26,'1v9cz7u']],[[41,'1hozf2b']],[[67,'vqwxe8']]]],
cynic22: [[[[90,'kc8ri4']],[[43,'17tpz0a'],[9,'wtn63u']]], [[[64,'z7kyhs']],[[57,'1boxz8z']],[[16,'1li278h']]]],
shark22: [[[[69,'1jewr3s']],[[57,'n9gx6r']]], [[[11,'bwyx5b'],[81,'1fq31ie']],[[40,'12rof3q'],[20,'1971krd']]]],
firsts22: [[[[19,'1rk8ek9'],[60,'16p91ef']],[[33,'1w1mc3l']],[[23,'hfdd5e']]], [[[20,'13c0ks']],[[26,'m9laz5']],[[59,'1ybsuin']]]],
habituate22: [[[[75,'1fj7ys3']],[[39,'ij95xg']],[[41,'vdrrjr']]], [[[39,'1kx0l4y'],[9,'1el8c43']],[[42,'y3452n']],[[62,'d77ics']]]],
doorway22: [[[[46,'11ws9ny'],[31,'1ednc4r']],[[74,'1igpgkx']]], [[[34,'1ls0yeu']],[[123,'1cx7plv']]]],
recall22: [[[[69,'1qxya8c']],[[31,'1rfn4rs']],[[19,'l3g3sy'],[24,'1cvox9k']]], [[[9,'4dtflo']],[[46,'1etw6al']],[[94,'1c2f9qq']]]],
nostalgia22: [[[[25,'1405rn1']],[[32,'hsygc0']],[[61,'pzn6on']],[[28,'1qixrmt']]], [[[22,'1qi2r4r']],[[52,'1mjz1qd']],[[64,'1fda2km']]]],
splinter22: [[[[66,'1mz353w']],[[43,'nmsu1o']],[[16,'13j8i3j']]], [[[38,'ssbhh6']],[[35,'rp2zcb']],[[45,'1l92x8a']],[[24,'yyn9w0']]]],
memory22: [[[[24,'158n9sj']],[[14,'1ysnggj'],[22,'12t788f']],[[49,'fp2qvv']]], [[[39,'1i41u7f']],[[16,'1cba7']],[[24,'83tnxt']],[[24,'1ch630i']],[[14,'dof9vm']],[[16,'1t489bj']],[[6,'1q6lo0l']],[[3,'7x6xx']],[[23,'1tzo1o4']]]],
feet: [[[[46,'1rra1z6']],[[16,'1lpwt0c']],[[55,'1uszoa1']]], [[[53,'4h807b']],[[31,'1ab07uh']],[[14,'1hqjb2v'],[31,'18s0ahm']],[[15,'l20yvg']],[[3,'4c4t6b']]]],
apart22: [[[[8,'1h04ewz']],[[48,'q22nkn']],[[17,'1nwmqk']],[[51,'dt50v3']],[[23,'mcgxw0']]], [[[20,'1nqwjgv']],[[72,'8byodz']],[[48,'1jw887u'],[23,'ki1xk4']]]],
hug: [[[[33,'1ndgnj4']],[[37,'322n2k']],[[66,'1xjq070']]], [[[32,'1uksnv9']],[[88,'1wj0iuq']],[[26,'151yaq0']]]],
stranger: [[[[49,'1kqzdjv']],[[34,'1uythv5']],[[25,'323cc']]], [[[55,'1xv1hls']],[[64,'13hi3m8']],[[5,'o3iawi']],[[18,'qj6s9e']],[[12,'m398j']]]],
hes1228: [[[[24,'1rzu8az']],[[13,'19iled4'],[8,'1uyys13']],[[39,'1h3g2md']],[[49,'1tlei1y']],[[18,'1fqsxi6'],[21,'1fr4ycx']]], [[[10,'vrnp7y']],[[38,'34leqd']],[[37,'i540fo']],[[11,'x3xr08']],[[18,'15slio8']],[[14,'129o9gn']],[[20,'eph4vp']]]],
delshoore1228: [[[[91,'1msvsco']],[[43,'xbwwpy']],[[38,'12ae2pu']]], [[[33,'1ufaj9c']],[[20,'18dvvpc']],[[36,'963xu3']],[[45,'1olppsg']]]],
badan1228: [[[[41,'16556kd']],[[6,'1hfyk4r']],[[24,'b593f']],[[6,'1swxwh7']],[[29,'1u35z4s']],[[6,'i2yl1s']],[[37,'9fz3h4']]], [[[37,'187cnlt']],[[22,'1j1doi3'],[5,'1csvv4m']],[[10,'1cg7oqp']],[[17,'11h1skx'],[4,'cx4x']],[[54,'1s866hw']]]],
khali1228: [[[[31,'56woq4']],[[17,'7su9oy']],[[14,'gqjjpo']],[[18,'p62ymk'],[65,'vv57g5']]], [[[28,'lef07n'],[12,'n6qqi7']],[[28,'k8tnwf']],[[52,'bfcpyn']]]],
yekam1228: [[[[24,'b2cyrl']],[[14,'1b6jen3']],[[4,'23z5hr']],[[4,'18husv3']],[[2,'xw3hy']],[[32,'14a0luh']]], [[[20,'2lnwes']],[[9,'6jhcp2']],[[12,'1t5rvhr']],[[17,'ubwp3z']],[[4,'4i0f62']]]],
dalil1228: [[[[15,'9tcc09']],[[15,'t2sl03']],[[14,'1kbt5xl']],[[13,'h9h4ne']],[[18,'17ofhag']],[[10,'513cc6']],[[36,'og6fy0']],[[13,'lpm3f4']],[[29,'1xbxolx']]], [[[15,'1qruo5h']],[[54,'w9ey4t']],[[8,'1ia4fwd']],[[20,'12amwoe']],[[9,'1roi4b0']],[[12,'96wznb']]]],
aram1228: [[[[82,'165tjzm']],[[23,'17d8myn']],[[27,'1qm6jzc']]], [[[7,'xzbhpf'],[32,'1033m13']],[[71,'haaxk5']],[[24,'nbrmxo']],[[31,'bkcsml']]]],
ashk1228: [[[[26,'1q2868b']],[[15,'1y5ecq6']],[[4,'1qep0kq']],[[19,'1j0cpss']],[[8,'sdf5lm']],[[11,'145u4c6']],[[18,'1lym421']],[[5,'ixhv9y']],[[19,'1h9c5mn']]], [[[23,'nkmidx']],[[22,'ue6qx6']],[[2,'1owynh9']],[[31,'1yb2tce']],[[34,'nj0k4']]]],
khodzani1228: [[[[35,'1xjjlr3']],[[25,'17gzq44']],[[12,'14qiv8q']],[[9,'1i9zkha']],[[15,'rm0eqs']],[[14,'1ghhl4y']]], [[[7,'1qbvx5w']],[[26,'1l3p0wm']],[[2,'14jc0go']],[[20,'1au6sfo']],[[11,'1qsusu1']],[[25,'gjizcd']],[[4,'4i0f62']],[[41,'s5g7u2']]]],
ghazi1228: [[[[17,'heiqtk']],[[16,'1r9g49v']],[[5,'1farign']],[[2,'1g6yh3h']],[[11,'14xrcnt']],[[2,'1g6yh3h',1]],[[13,'10cu0vw']],[[2,'1g6yh3h',2]],[[8,'g8me6f']],[[2,'1g6yh3h',3]],[[9,'1yxb52r']],[[3,'2nivxs']]], [[[28,'1sacsgq']],[[19,'17j1g7o']],[[2,'xw3hy']],[[30,'151z822']],[[54,'oaimhe']]]],
tanbih1228: [[[[19,'mi4xe3'],[20,'vt2pah']],[[20,'126zii5']],[[12,'crhcpf']],[[11,'1moghe7']],[[9,'7qhy2f']],[[2,'rx2f09']],[[21,'n9nbw']],[[4,'13jtqv3']],[[21,'1b3sd7h']],[[11,'80iu2y']]], [[[13,'16piyer']],[[15,'1ehn2cn']],[[33,'1tif1t3']],[[22,'wlwy5t']],[[12,'143quox']],[[27,'1br1voo']],[[20,'1hw446m']],[[13,'1w9gz7d']]]],
baba1228: [[[[29,'1ex80zs']],[[10,'1jxfxt8']],[[10,'13n452k']],[[49,'13f9bx2']],[[9,'51czix']],[[56,'i0qx05']],[[5,'1cohqr0']]], [[[42,'1r5tzmi']],[[62,'1kxgg6c']],[[10,'h15y3']],[[10,'15sfybo']]]],
hamdoost1228: [[[[17,'txwwbl']],[[12,'hap2mx']],[[6,'14u85uw'],[23,'1lqtixl']],[[5,'1lr9kux']],[[11,'1svbyi7'],[17,'1e2e1xp'],[6,'1cx5m2a']],[[15,'f5gq0f']]], [[[35,'12kbvsh']],[[31,'12sfi3s']],[[39,'qmdcj5'],[9,'1cbsmav']]]],
haminam1228: [[[[30,'17etisk']],[[34,'11u3j15']],[[19,'jznqav']],[[10,'176s6we']],[[16,'voytnh']]], [[[36,'1hi4fe2']],[[20,'4xl4x']],[[8,'10fh7qg']],[[13,'15mpxma'],[14,'1j2wz16'],[18,'o41f52']],[[37,'6rqnql']]]],
panjkhat1228: [[[[42,'nu3qsm'],[24,'1c2nup1']],[[7,'1rnafqf']],[[7,'1z0y5uf']],[[9,'no4bof']],[[9,'1d074ci']],[[32,'kh7b81']],[[6,'1t3euqv']],[[58,'eavtp8']]], [[[36,'963xu3']],[[18,'nt4xwb']],[[17,'5ilg5k']],[[2,'iird4e']],[[48,'1bbhij6'],[12,'1vozfqa']],[[24,'1ws7djm']],[[32,'158wj5o']]]]
};
const FIND = ['Fawning Why the Need to Please Makes Us Lose Ourselves--and', 'The Emotional Lives of Teenagers Raising Connected,', 'Guilt Free Reclaiming Your Life from Unreasonable', 'Mattering The Secret to Building a Life of Deep Connection', 'The Good Life Lessons from the World', 'Validation How the Skill Set That Revolutionized Psychology', 'The Joy of Solitude How to Reconnect with Yourself in an', 'The Grieving Brain (Mary-Frances OConnor)', 'Raising an Emotionally Intelligent Child (John Gottman,', 'The Power of Regret - How Looking Backward Moves Us Forward', 'The Perfection Trap The Power of Good Enough in a World', 'Too Sensitive Rejection, Resilience, and the Science of', 'Hope for Cynics The Surprising Science of Human Goodness', 'The Let Them Theory (Mel Robbins, Sawyer Robbins)', 'Toxic Positivity (Whitney Goodman)', 'Look Again The Power of Noticing What Was Always There', 'How To Change The Science Of Getting From Where You Are To', 'Addicted to Anxiety How to Break the Habit (Owen O', 'Why We Remember Unlocking Memory', 'Hidden Potential The Science of Achieving Greater Things', 'How to Not Die Alone The Surprising Science That Will Help', 'Passionate Marriage Keeping Love and Intimacy Alive in', 'Why Won', 'Mating in Captivity Unlocking Erotic Intelligence (Esther', 'The Lies We Tell Ourselves How to Face the Truth, Accept', 'Us (Terrence Real)', 'Psychobabble Viral Mental Health Myths the Truths to Set', 'Games People Play - The Basic Handbook of Transactional', 'Getting the Love You Want A Guide for Couples Third Edition', 'The Erotic Mind Unlocking the Inner Sources of Passion and', 'The All-Or-Nothing Marriage (Eli J. Finkel)', 'What Every BODY is Saying (Joe Navarro Marvin Karlins)', 'Co-Creating Change Effective Dynamic Therapy Techniques'];   // how that book's file is called in his Drive
const LIB = ['wardrobe', 'hug', 'sorryyou', 'stranger', 'changehim', 'child8', 'yesbut', 'imago', 'chase', 'minutes21', 'feet', 'hes1228', 'delshoore1228', 'badan1228', 'khali1228', 'yekam1228', 'dalil1228', 'aram1228', 'ashk1228', 'khodzani1228', 'ghazi1228', 'tanbih1228', 'baba1228', 'hamdoost1228', 'haminam1228', 'panjkhat1228'];   // the book lies in his Drive folder library; every other one in the folder reel book inside it
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const CSS = `
.own{display:none}
.card[data-view="own"] .own{display:block}
.card[data-view="own"] .txt,.card[data-view="own"] .key,.card[data-view="own"] .dmq{display:none}
.own .o-say{margin:0 0 12px;font-size:15.5px;line-height:1.95}
.own .o-name{margin:0 0 16px;direction:ltr;text-align:right;font-weight:800;font-size:18px;line-height:1.5}
.own .o-small{margin:12px 0 0;font-size:13.5px;line-height:1.85;opacity:.85}
.own .o-pick{position:relative;overflow:hidden;background:var(--k);color:var(--c);border-color:var(--k)}
.own .o-pick input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}
.own .o-pick:focus-within{outline:3px solid currentColor;outline-offset:2px}
.own .o-pick[aria-disabled=true]{opacity:.6;pointer-events:none}
.own .o-tx p{margin:0 0 .85em;font-size:clamp(17px,4.5vw,19.5px);line-height:2.05}
.own .o-tx p[lang=en]{direction:ltr;text-align:left}
.own .o-en{direction:ltr;text-align:left;font:400 clamp(16.5px,4.3vw,18.5px)/1.75 Georgia,"Times New Roman",serif}
.own .o-en p{margin:0 0 .8em}
.own mark{background:color-mix(in srgb,currentColor 17%,transparent);color:inherit;border-radius:4px;padding:.1em .15em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.own .o-fa{display:inline-flex;align-items:center;min-height:42px;margin:0 0 22px;padding:0 15px;border:1.5px solid currentColor;border-radius:99px;background:none;color:inherit;font-family:inherit;font-size:14px;line-height:1.5;font-weight:800;text-decoration:none;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.own .o-fa:focus-visible,.own .o-find:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.own .o-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}
.own .o-row .o-fa{margin:0}
.own .o-act{margin:0 0 6px;background:var(--k);color:var(--c);border-color:var(--k)}
.own .o-wait{display:flex;align-items:center;gap:12px;margin:0 0 12px;font-size:15.5px;line-height:1.95}
.own .o-wait i{flex:none;width:22px;height:22px;border:3px solid color-mix(in srgb,currentColor 30%,transparent);border-top-color:currentColor;border-radius:50%;animation:o-turn 1s linear infinite}
@keyframes o-turn{to{transform:rotate(1turn)}}
.own .o-gap{margin:4px 0 20px;border:0;border-top:1.5px solid color-mix(in srgb,currentColor 35%,transparent)}
.own .o-find{display:block;max-width:100%;min-height:44px;margin:0 0 10px;padding:8px 15px;border:1.5px solid currentColor;border-radius:14px;background:none;color:inherit;font:700 15.5px/1.5 Georgia,serif;direction:ltr;text-align:left;touch-action:manipulation}`;
function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }

/* ---------- what was read before ---------- */
const mem = {};
let base = null;
const db = () => base = base || new Promise((ok, no) => {
  const r = indexedDB.open('tapagh-own', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('t');
  r.onsuccess = () => ok(r.result);
  r.onerror = r.onblocked = () => no(r.error || Error('db'));
});
async function had(id) {
  if (mem[id]) return mem[id];
  try {
    const d = await db();
    const v = await new Promise((ok, no) => { const r = d.transaction('t').objectStore('t').get(id); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    if (v && v.at === JSON.stringify(AT[id])) return mem[id] = v;   // read for these very places
  } catch (e) {}
  return null;
}
async function keep(id, v) {
  mem[id] = v;
  try { const d = await db(); await new Promise((ok, no) => { const t = d.transaction('t', 'readwrite'); t.objectStore('t').put(v, id); t.oncomplete = ok; t.onerror = () => no(t.error); }); } catch (e) {}
}

/* ---------- the book: an EPUB is a zip of web pages ---------- */
async function unzip(file) {
  const u = new Uint8Array(await file.arrayBuffer()), v = new DataView(u.buffer), td = new TextDecoder(), f = {};
  let e = u.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw Error('zip');
  let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    if (v.getUint32(p, true) !== 0x02014b50) throw Error('zip');
    const n = v.getUint16(p + 28, true);
    f[td.decode(u.subarray(p + 46, p + 46 + n))] = {m: v.getUint16(p + 10, true), z: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true)};
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async name => {
    const x = f[name];
    if (!x) return '';
    const a = x.o + 30 + v.getUint16(x.o + 26, true) + v.getUint16(x.o + 28, true), d = u.subarray(a, a + x.z);
    return x.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : td.decode(d);
  };
}
const attr = (tag, n) => { const m = new RegExp('\\s' + n + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')').exec(tag); return m ? (m[2] !== undefined ? m[2] : m[3]).replace(/&amp;/g, '&') : ''; };
async function pages(file) {   // the book's pages, in reading order
  const read = await unzip(file), box = await read('META-INF/container.xml');
  const opf = attr((/<(?:\w+:)?rootfile\b[^>]*>/.exec(box) || [''])[0], 'full-path'), x = await read(opf), dir = opf.replace(/[^/]*$/, ''), at = {};
  if (!x) throw Error('epub');
  (x.match(/<(?:\w+:)?item\b[^>]*>/g) || []).forEach(t => { at[attr(t, 'id')] = attr(t, 'href'); });
  const full = h => { const o = []; (dir + decodeURIComponent(h.split('#')[0])).split('/').forEach(s => { if (s === '..') o.pop(); else if (s && s !== '.') o.push(s); }); return o.join('/'); };
  const out = [];
  for (const t of x.match(/<(?:\w+:)?itemref\b[^>]*>/g) || []) { const h = at[attr(t, 'idref')]; if (h) out.push(await read(full(h))); }
  return out;
}
const tidy = s => s.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
const flat = s => tidy(s).toLowerCase().replace(/[’‘]/g, "'");
const BLOCK = new Set('P H1 H2 H3 H4 H5 H6 LI UL OL DL DT DD BLOCKQUOTE DIV TABLE TR TD TH PRE FIGURE FIGCAPTION SECTION ARTICLE ASIDE HEADER FOOTER MAIN NAV BODY'.split(' '));
function paras(html) {
  const d = new DOMParser().parseFromString(html.replace(/<(title|script|style|iframe|textarea|noscript)\b[^>]*\/>/gi, ''), 'text/html'), out = [];
  d.querySelectorAll('script,style').forEach(x => x.remove());
  d.querySelectorAll('br').forEach(x => x.replaceWith(' '));
  d.querySelectorAll('sup').forEach(x => { if (/^[\s\d*†‡,[\]()]*$/.test(x.textContent)) x.remove(); });   // the numbers of the notes
  const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
  let last = null, cur = '';
  while (w.nextNode()) {
    let b = w.currentNode.parentNode;
    while (!BLOCK.has(b.nodeName)) b = b.parentNode;
    if (b !== last) { if (tidy(cur)) out.push(tidy(cur)); cur = ''; last = b; }
    cur += w.currentNode.data;
  }
  if (tidy(cur)) out.push(tidy(cur));
  return out;
}
function cut(P, F, at) {   // the paragraphs from the one with the first words to the one with the last words
  const out = [];
  for (const [a, z] of at) {
    const i = F.findIndex(x => x.includes(a));
    if (i < 0) return null;
    const j = z ? F.findIndex((x, k) => k >= i && x.includes(z)) : i;
    if (j < 0) return null;
    out.push(P.slice(i, j + 1));
  }
  return out;
}
async function readBook(file) {   // the cards whose passage stands in this book
  const P = [];
  for (const h of await pages(file)) P.push(...paras(h));
  const F = P.map(flat), got = [];
  for (const id of Object.keys(AT)) {
    const parts = cut(P, F, AT[id]);
    if (parts) { await keep(id, {...(await had(id) || {}), at: JSON.stringify(AT[id]), parts}); got.push(id); }
  }
  return got;
}

/* ---------- his own workbench: the same door and the same sign-in as «لینک» ---------- */
const KEYS = 'tapagh.link.key', ASKED = 'tapagh.link.ask', APPID = 'tapagh.link.app', USED = 'tapagh.own.used';
const MCP = 'https://connect.composio.dev/mcp', AUTH = 'https://connect.composio.dev/oauth/authorize', LOGIN = 'https://login.composio.dev/oauth2/', BACK = new URL('../link/', location.href).href;   // the sign-in comes back to «لینک», which is known there already
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bin = a => btoa(String.fromCharCode(...a)), b64 = s => { const a = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < a.length; i += 8190) o += bin(a.subarray(i, i + 8190)); return o; };
const urlsafe = s => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), random = n => urlsafe(bin(crypto.getRandomValues(new Uint8Array(n))));
const oops = (code, message) => ({code, message: String(message || '')});
const held = () => { const k = store.get(KEYS, null); return k && typeof k === 'object' && (k.a || k.ck) ? k : null; };
function hold(j, c, r) { store.set(KEYS, {a: j.access_token, r: j.refresh_token || r || '', e: Date.now() + (Number(j.expires_in) || 300) * 1000, c, at: Date.now()}); }
async function ask4(path, body, json) {
  const r = await fetch(LOGIN + path, {method: 'POST', headers: {'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded'}, body: json ? JSON.stringify(body) : new URLSearchParams(body)});
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw oops('refused', (j && (j.error_description || j.error)) || r.status);
  return j;
}
async function connect() {
  let id = store.get(APPID, '');
  if (typeof id !== 'string' || !id) {
    id = (await ask4('register', {client_name: 'Foorooghmand app', redirect_uris: [BACK], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none', application_type: 'web'}, true)).client_id;
    if (!id) throw oops('refused', 'no id');
    store.set(APPID, id);
  }
  const v = random(48), s = random(18), h = urlsafe(bin(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))));
  store.set(ASKED, {v, s, id, at: Date.now()});
  (window.top || window).location.assign(AUTH + '?' + new URLSearchParams({response_type: 'code', client_id: id, redirect_uri: BACK, code_challenge: h, code_challenge_method: 'S256', state: s, scope: 'openid profile email offline_access', resource: MCP}));
}
async function renew(was) {   // one tab at a time, also with the tabs of «لینک»: the ticket for a new key can be used only once
  const go = async () => {
    const k = held();
    if (!k || !k.r) return false;
    if (k.a !== was) return true;
    try { hold(await ask4('token', {grant_type: 'refresh_token', refresh_token: k.r, client_id: k.c, resource: MCP}), k.c, k.r); return true; }
    catch (e) {
      if (!e.code) { try { await fetch('https://connect.composio.dev/.well-known/oauth-protected-resource', {cache: 'no-store'}); } catch (x) { throw oops('net'); } }
      store.set(KEYS, null);
      return false;
    }
  };
  return navigator.locks ? navigator.locks.request('tapagh.link', go) : go();
}
let sid = '', hello = null, rid = 0;
async function post(msg, again) {
  let k = held();
  if (!k) throw oops('login');
  if (k.a && k.e - Date.now() < 60000) { if (!(await renew(k.a))) throw oops('login'); k = held(); }
  const h = {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18'};
  if (k.ck) h['x-consumer-api-key'] = k.ck; else h.Authorization = 'Bearer ' + k.a;
  if (sid) h['Mcp-Session-Id'] = sid;
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 175000);
  let r, t;
  try { r = await fetch(MCP, {method: 'POST', headers: h, body: JSON.stringify(msg), signal: stop.signal}); t = await r.text(); } catch (e) { throw oops('net', e && e.message); } finally { clearTimeout(late); }
  if (r.status === 401 || r.status === 403) { if (!again && k.a && await renew(k.a)) return post(msg, true); if (k.ck) store.set(KEYS, null); throw oops('login', t); }
  if (r.status === 404 && sid) { sid = ''; hello = null; throw oops('session'); }
  if (r.status === 429) throw oops('busy');
  if (!r.ok) throw oops('http', r.status + ' ' + t.slice(0, 160));
  sid = r.headers.get('mcp-session-id') || sid;
  if (msg.id === undefined) return null;
  let m = null;
  const look1 = x => { try { const j = JSON.parse(x); if (j && j.id === msg.id) m = j; } catch (e) {} };
  if (/^\s*\{/.test(t)) look1(t); else t.split(/\r?\n\r?\n/).forEach(ev => look1(ev.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n')));
  if (!m) throw oops('empty', t.slice(0, 160));
  if (m.error) throw oops('rpc', m.error.message);
  return m.result;
}
async function run(code) {   // a few lines in a room of their own over there; the answer comes back between two marks
  for (let n = 0; ; n++) {
    try {
      if (!hello) hello = (async () => { await post({jsonrpc: '2.0', id: ++rid, method: 'initialize', params: {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'foorooghmand-app', version: '1.0'}}}); await post({jsonrpc: '2.0', method: 'notifications/initialized'}).catch(() => {}); })();
      try { await hello; } catch (e) { hello = null; throw e; }
      const wrapped = "import base64 as _ob\n_ok = {'run_composio_tool': run_composio_tool, 'invoke_llm': invoke_llm}\nexec(_ob.b64decode('" + b64(code) + "').decode(), _ok)\n_ok['OUT']";
      const r = JSON.stringify(await post({jsonrpc: '2.0', id: ++rid, method: 'tools/call', params: {name: 'COMPOSIO_REMOTE_WORKBENCH', arguments: {code_to_execute: wrapped, thought: 'Open his own book at one place'}}}));
      const m = r.match(/LK1:([A-Za-z0-9+/=]*):LK2/);
      if (!m) throw oops('answer', r.slice(0, 400));
      const a = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
      return JSON.parse(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate'))).text());
    } catch (e) {
      if (n >= 2 || !/^(net|session|busy|http|empty)$/.test(e.code || '')) throw e;
      await sleep(1500 * (n + 1));
    }
  }
}
let prog = '';
async function over(what, a) {   // one of the two jobs of own.py: give (the passages) or farsi (their translation)
  if (!prog) {
    try { const r = await fetch('own.py?v=fca5df96'); if (!r.ok) throw Error(r.status); prog = await r.text(); } catch (e) { throw oops('net', e && e.message); }
    if (!/^def give\(A\)/m.test(prog)) { prog = ''; throw oops('page'); }
  }
  const o = await run(prog + '\nOUT = ' + what + "(json.loads(base64.b64decode('" + b64(JSON.stringify(a)) + "').decode()))");
  if (o.err) throw oops(o.err, o.say);
  return o;
}
const way = {}, turn = {};   // what is on its way, so that nothing is asked for twice
function fromDrive(id) {   // the passages of all cards of this card's book, out of the file in his Drive
  const n = BOOK[id];
  return way[n] = way[n] || (async () => {
    const at = {};
    Object.keys(BOOK).forEach(i => { if (BOOK[i] === n && !PDF.includes(i)) at[i] = AT[i]; });
    const o = await over('give', {find: FIND[n], at});
    for (const i of Object.keys(o.cards)) if (AT[i] && !(await had(i))) await keep(i, {at: JSON.stringify(AT[i]), parts: o.cards[i]});
    store.set(USED, 1);
  })().finally(() => { delete way[n]; });
}
let exact = () => null;   // the page's own list of the sentences that it took from the book (id -> {me, book}); the page hands it over with show() and ready()
function words(t) { const T = []; t.replace(/[\p{L}\p{N}]+/gu, (w, i) => { T.push([i, i + w.length, w.toLowerCase()]); return w; }); return T; }
const notes = s => s.replace(/\s*\[(?:\d+|\*)\]/g, '').replace(/(?:fn\d+(?:,\s*)?)+/g, '').replace(/(\p{L}[.,;:?!”’")]+)\d{1,3}(?:,\s?\d{1,3})*(?=\s|$)/gu, '$1');   // the numbers of the notes that stand in the running text: [2], fn3, group.15 In
const cutKey = (id, k) => CUT[id] && CUT[id][k - 1] ? JSON.stringify(CUT[id][k - 1]) : '';
function short(v, id, k) {   // what is left of the passage for this reel, word for word: ['a paragraph', …]; null = no cut for it, or his file reads differently
  if (!cutKey(id, k)) return null;
  const P = v.parts.flat().map(t => [t, words(t)]);
  const run = ([n, h, q = 0]) => {   // q = how often the same words stand further up
    for (const [t, T] of P) for (let i = 0; i + n <= T.length; i++) if (sum(T.slice(i, i + n).map(w => w[2])) === h && !q--) {
      let x = T[i][0], y = T[i + n - 1][1];
      while (x > 0 && /[“‘"'([]/.test(t[x - 1])) x--;
      y += /^(?:[.,!?…:;"”’')\]]| ”| ?_+| \.(?=[ .”"’]))*/.exec(t.slice(y))[0].length;
      const r = notes(t.slice(x, y)).replace(/^([“‘"'([]*)([a-z])/, (m, q, c) => q + c.toUpperCase());   // where the front or the end of a sentence was cut off: a capital, a full stop
      return /[.!?…:”"’')\]]$/.test(r) ? r : r.replace(/[,;\s]+$/, '') + '.';
    }
    return '';
  };
  const out = CUT[id][k - 1].map(p => p.map(run));
  return out.flat().includes('') ? null : out.map(p => p.join(' '));
}
const inFa = (v, id, k) => { const x = v && v.short && v.short[k]; return x && x.c === cutKey(id, k) ? x.fa : null; };   // its translation, made for this very cut
function toFarsi(id, k) {   // the passage in Persian (k: only what is left of it for this reel); the sentences that stand on the card go marked, with the Persian they have there
  const job = id + '/' + (k || 0);
  return turn[job] = turn[job] || (async () => {
    const v = await had(id), cut = k ? short(v, id, k) : null, own = exact(id) || {}, S = [...new Set([...(own.me || []), ...(own.book || [])])], known = [];
    const p = (cut || v.parts.flat()).map(t => {
      let o = '', at = 0;
      for (const [a, z, in1] of spans(t, id)) { in1.forEach(([x, y, n]) => { if (S[n]) known.push([t.slice(x, y), S[n]]); }); o += t.slice(at, a) + '⟦' + t.slice(a, z) + '⟧'; at = z; }
      return o + t.slice(at);
    });
    const o = await over('farsi', {p, k: known, ...(cut ? {short: 1} : {})});
    if (!Array.isArray(o.fa) || o.fa.length !== p.length) throw oops('fa');
    const now = await had(id) || v;   // the other reel's may have come meanwhile
    let i = 0;
    await keep(id, cut ? {...now, short: {...now.short, [k]: {c: cutKey(id, k), fa: o.fa}}} : {...now, fa: v.parts.map(ps => ps.map(() => o.fa[i++]))});
  })().finally(() => { delete turn[job]; });
}
let going = false, reads = '';
const lost = new Set();
const lacks = async id => {   // what a card still needs before he opens it: the passage, or the Persian of what he would see first
  const v = await had(id);
  if (!v) return fromDrive;
  if (!CUT[id]) return v.fa ? null : toFarsi;
  for (const k of [1, 2]) if (short(v, id, k) && !inFa(v, id, k)) return i => toFarsi(i, k);
  return null;
};
async function rest(o, now) {   // quietly, one after the other: the other reel of the card he reads and the card after it, in Persian too; then the English of the others
  if (now) reads = now;
  if (going || !held()) return;
  going = true;
  try {
    for (;;) {
      const ids = o.ids().filter(id => AT[id] && !PDF.includes(id) && !lost.has(id)), next = ids[ids.indexOf(reads) + 1];
      let id = CUT[reads] && ids.includes(reads) ? reads : next, job = id ? await lacks(id) : null;
      if (!job && id !== next && next) job = await lacks(id = next);
      if (!job) for (const x of ids) if (!(await had(x))) { id = x; job = fromDrive; break; }
      if (!job) break;
      while (o.busy() || document.hidden) await sleep(4000);
      try { await job(id); if (!(await had(id))) lost.add(id); } catch (e) { if (!/^(none|open|fa)$/.test(e.code || '')) break; lost.add(id); }
    }
  } finally { going = false; }
}

/* ---------- on the card ---------- */
function sum(words) {
  const s = words.join(' ');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h.toString(36);
}
function spans(text, id) {   // where the card's tinted sentences stand in a paragraph: [from, to, [[from, to, which of the card's sentences], …]]
  const T = [], hit = [], one = [];
  text.replace(/[\p{L}\p{N}]+/gu, (w, i) => { T.push([i, i + w.length, w.toLowerCase()]); return w; });
  for (const [n, h, k] of IN[id] || []) for (let i = 0; i + n <= T.length; i++) if (sum(T.slice(i, i + n).map(t => t[2])) === h) hit.push([T[i][0], T[i + n - 1][1], k]);
  hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  hit.forEach(h => { const l = one[one.length - 1]; if (l && h[0] <= l[1]) { l[1] = Math.max(l[1], h[1]); l[2].push(h); } else one.push([h[0], h[1], [h]]); });   // two that overlap become one
  return one;
}
function para(text, id) {
  const p = el('p');
  let at = 0;
  for (const [a, z] of spans(text, id)) { p.append(text.slice(at, a), el('mark', '', text.slice(a, z))); at = z; }
  p.append(text.slice(at));
  return p;
}
function farsi(t) {   // a translated paragraph; ⟦ ⟧ are the tinted sentences
  const p = el('p');
  if (/^[^⟦⟧]*(⟦[^⟦⟧]+⟧[^⟦⟧]*)*$/.test(t)) t.split(/[⟦⟧]/).forEach((x, i) => { if (x) p.append(i % 2 ? el('mark', '', x) : x); }); else p.textContent = t.replace(/[⟦⟧]/g, '');
  return p;
}
function piece(ps, id) {
  const box = document.createDocumentFragment(), en = el('div', 'o-en');
  en.lang = 'en';
  en.append(...ps.map(p => para(p, id)));
  const go = el('a', 'o-fa', 'به فارسی');
  go.href = 'https://translate.google.com/?sl=en&tl=fa&op=translate&text=' + encodeURIComponent(ps.join('\n\n'));
  go.target = '_blank';
  go.rel = 'noopener';
  box.append(en, go);
  return box;
}
const TINT = ' جمله‌های رنگی همونایی‌ان که تو متنِ کارت هم هستن.';
function text(box, c, o, v, k, full, eng) {   // in Persian, or in the book's own English; what is left of the passage for this reel, or all of it
  const id = c.id, cut = full ? null : short(v, id, k), parts = cut ? [cut] : v.parts, fas = cut ? [inFa(v, id, k)] : v.fa, row = el('div', 'o-row');
  const put = (t, f) => { const b = el('button', 'o-fa', t); b.type = 'button'; b.addEventListener('click', f); row.append(b); };
  put(eng ? 'فارسیش رو نشون بده' : 'انگلیسیش رو نشون بده', () => { text(box, c, o, v, k, full, !eng); });
  if (cutKey(id, k)) put(full ? 'کوتاهش رو نشون بده' : 'کلِ این تیکه رو نشون بده', () => { open(c, box, o, k, !full); });
  const tail = eng ? '' : ' ترجمه‌ش کارِ مترجمِ ماشینیه.';
  box.replaceChildren(el('p', 'o-say', cut ? 'این جمله‌های خودِ کتابه، از رو فایلِ خودت. فقط بریدمش که اندازه‌ی ریل بشه؛ هیچ کلمه‌ایش عوض نشده.' + tail
    : (eng ? 'این عینِ متنِ انگلیسیِ خودِ کتابه، از رو فایلِ خودت.' : 'این متنِ خودِ کتابه، جمله به جمله، از رو فایلِ خودت.' + tail) + TINT), row);
  let n = 0;
  parts.forEach((ps, i) => {
    if (i) box.append(el('hr', 'o-gap'));
    const d = el('div', eng ? 'o-en' : 'o-tx');
    if (eng) d.lang = 'en';
    ps.forEach((p, j) => {
      const t = eng ? '' : fas[i][j], x = cut ? el('p', '', t ? t.replace(/[⟦⟧]/g, '') : p) : t ? farsi(t) : para(p, id);
      if (!eng && !t) x.lang = 'en';
      n += x.textContent.split(/\s+/).filter(Boolean).length;
      d.append(x);
    });
    box.append(d);
  });
  if (cut) box.append(el('p', 'o-small', 'حدودِ ' + fa(Math.max(5, Math.round(n / 2.5 / 5) * 5)) + ' ثانیه'));
}
function english(box, id, v, note, act) {   // no translation came: the English, in pieces that Google can translate
  const b = el('button', 'btn o-act', act[0]);
  b.type = 'button';
  b.addEventListener('click', act[1]);
  box.replaceChildren(el('p', 'o-say', note), b, el('p', 'o-small', 'تا اون موقع این عینِ متنِ انگلیسیِ خودِ کتابه. «به فارسی» ترجمه‌ی گوگلِ همون تیکه رو باز می‌کنه.'));
  v.parts.forEach((ps, i) => {
    if (i) box.append(el('hr', 'o-gap'));
    let now = [];   // pieces short enough for one look and one translation
    const flush = () => { if (now.length) box.append(piece(now, id)); now = []; };
    ps.forEach(p => { if (now.length && now.join(' ').length + p.length > 1100) flush(); now.push(p); });
    flush();
  });
}
function finds(box, id) {
  AT[id].forEach(([a]) => {
    const b = el('button', 'o-find', a);
    b.type = 'button';
    b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(a); b.textContent = a + ' ✓'; } catch (e) {} });
    box.append(b);
  });
}
function ask(box, c, o, note, act) {
  if (note) box.replaceChildren(el('p', 'o-say', note)); else box.replaceChildren();
  if (act) { const b = el('button', 'btn o-act', act[0]); b.type = 'button'; b.addEventListener('click', act[1]); box.append(b, el('p', 'o-small', 'یا فایلِ کتاب رو خودت بده:')); }
  if (PDF.includes(c.id)) {
    box.append(el('p', 'o-say', 'فایلِ این کتاب پی‌دی‌افه و این‌جا باز نمی‌شه. خودت بازش کن و اینا رو توش سرچ کن. روشون بزنی کپی می‌شن:'));
    finds(box, c.id);
    return;
  }
  if (!note) box.append(el('p', 'o-say', 'عینِ متنِ این تیکه از رو فایلِ خودِ کتاب میاد. یه بار انتخابش کن، کافیه.'));
  const pick = el('label', 'btn o-pick'), say = el('span', '', 'کتاب رو انتخاب کن'), inp = el('input');
  inp.type = 'file';
  inp.multiple = true;
  inp.accept = '.epub,application/epub+zip,application/octet-stream';
  inp.setAttribute('aria-label', 'فایلِ کتاب رو انتخاب کن');
  pick.append(say, inp);
  box.append(el('p', 'o-name', c.en), pick, el('p', 'o-small', LIB.includes(c.id) ? 'تو درایوت، تو پوشه‌ی library هست.' : 'تو درایوت هست: پوشه‌ی library، بعد پوشه‌ی reel book.'), el('p', 'o-small', 'می‌تونی چند تا کتاب رو با هم انتخاب کنی. فایل جایی فرستاده نمی‌شه و متنش فقط رو همین دستگاه می‌مونه.'));
  inp.addEventListener('change', async () => {
    const files = [...inp.files], got = [];
    let bad = 0;
    if (!files.length) return;
    pick.setAttribute('aria-disabled', 'true');
    inp.disabled = true;
    for (let i = 0; i < files.length; i++) {
      say.textContent = files.length > 1 ? 'دارم کتابِ ' + fa(i + 1) + ' از ' + fa(files.length) + ' رو می‌خونم…' : 'دارم کتاب رو می‌خونم…';
      await new Promise(r => setTimeout(r, 30));
      try { got.push(...await readBook(files[i])); } catch (e) { bad++; }
    }
    if (await had(c.id)) { open(c, box, o, +box.dataset.k || 0); return; }
    ask(box, c, o, typeof DecompressionStream === 'undefined' ? 'مرورگرت قدیمیه و نمی‌تونه کتاب رو باز کنه. به‌روزش کن و دوباره امتحان کن.'
      : bad === files.length ? 'این فایل باز نشد. فایلِ EPUBِ خودِ کتاب رو بده:'
      : got.length ? (files.length > 1 ? 'کتابِ این کارت توشون نبود، ولی متنِ ' : 'این فایل کتابِ این کارت نبود، ولی متنِ ') + fa(got.length) + ' تا کارتِ دیگه درست شد. کتابِ این یکی اینه:'
      : 'این فایل کتابِ این کارت نبود. کتابش اینه:');
  });
}
async function open(c, box, o, k, full) {   // k = which of the card's two reels this is (0: the card is one reel)
  if (o.exact) exact = o.exact;
  const here = () => box.isConnected && box.dataset.c === c.id, wait = t => {
    if (!here()) return;
    const w = el('p', 'o-wait');
    w.setAttribute('role', 'status');
    w.append(el('i'), el('span', '', t));
    box.replaceChildren(w);
  };
  box.dataset.c = c.id;
  box.dataset.k = k || 0;
  let v = await had(c.id), err = null;
  const cut = () => full || !v ? null : short(v, c.id, k), there = () => v && (cut() ? inFa(v, c.id, k) : v.fa);
  if (there()) { text(box, c, o, v, k, full); rest(o, c.id); return; }
  if (PDF.includes(c.id)) { ask(box, c, o); return; }
  const sign = ['وصلش کن', async () => {
    if (o.busy()) { o.toast('وسطِ ضبطی؛ اول «تموم» رو بزن.', 3600); return; }
    try { const h = parent !== window && parent.__app; if (h) { h.leaving = true; setTimeout(() => { h.leaving = false; }, 8000); } } catch (e) {}
    try { await connect(); } catch (e) { o.toast(navigator.onLine ? 'وصل نشد. از بخشِ «لینک» وصلش کن، بعد برگرد همین‌جا.' : 'اینترنت قطعه. وصل که شد دوباره بزن.', 5000); }
  }], again = ['دوباره', () => open(c, box, o, k, full)];
  const LOGGED = 'این دستگاه هنوز به حسابِ Composio وصل نیست. یه بار وصلش کن، از اون به بعد متنِ کتابا خودش از درایوت میاد.';
  if (!v) {
    if (!held()) { ask(box, c, o, LOGGED, sign); return; }
    wait('دارم کتاب رو از درایوت باز می‌کنم. چند ثانیه طول می‌کشه.');
    try { await fromDrive(c.id); } catch (e) { err = e; console.warn('own', e && e.code, e && e.message); }
    v = await had(c.id);
    if (!v) {
      if (!here()) return;
      const k = err && err.code;
      if (k === 'login') ask(box, c, o, LOGGED, sign);
      else if (k === 'none') ask(box, c, o, 'این کتاب تو درایوی که این‌جا وصله پیدا نشد. فایلش رو خودت انتخاب کن:');
      else if (k === 'drive') ask(box, c, o, 'درایوت به این حسابِ Composio وصل نیست. فایلِ کتاب رو خودت انتخاب کن:');
      else if (k === 'net' || k === 'busy') ask(box, c, o, navigator.onLine ? 'الان جواب نداد. یه بارِ دیگه بزن.' : 'اینترنت قطعه. وصل که شد دوباره بزن.', again);
      else ask(box, c, o, 'این بار باز نشد. یه بارِ دیگه بزن.', again);
      return;
    }
  }
  const NOFA = 'این دستگاه به حسابِ Composio وصل نیست و فارسیش بدونِ اون نمیاد. یه بار وصلش کن.';
  const eng = () => cut() ? {parts: [cut()]} : v;
  if (!there()) {
    if (!held()) { english(box, c.id, eng(), NOFA, sign); return; }
    wait(cut() ? 'دارم به فارسی برش می‌گردونم. بیست ثانیه‌ای طول می‌کشه.' : 'دارم به فارسی برش می‌گردونم. ده، پونزده ثانیه طول می‌کشه.');
    err = null;
    try { await toFarsi(c.id, cut() ? k : 0); } catch (e) { err = e; console.warn('own fa', e && e.code, e && e.message); }
    v = await had(c.id);
  }
  if (here()) {
    if (there()) text(box, c, o, v, k, full);
    else if (err && err.code === 'login') english(box, c.id, eng(), NOFA, sign);
    else english(box, c.id, eng(), navigator.onLine ? 'فارسیش این بار نیومد. یه بارِ دیگه بزن.' : 'اینترنت قطعه و فارسیش نیومد. وصل که شد دوباره بزن.', again);
  }
  rest(o, c.id);
}
window.KetabOwn = {
  has: id => !!AT[id],
  box() {
    if (!document.getElementById('ownCss')) { const s = el('style'); s.id = 'ownCss'; s.textContent = CSS; document.head.append(s); }
    return el('div', 'own');
  },
  show: open,   // (card, its place, {ids(), busy(), holding(), toast(), exact()}, which of its two reels)
  ready(o) { if (o.exact) exact = o.exact; if (store.get(USED, 0)) setTimeout(() => rest(o), 5000); }   // he uses it: the cards on the page get their passages by themselves
};
})();
