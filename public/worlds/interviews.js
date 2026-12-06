/* Parcours interactifs de démonstration ; les conseils affichés sont des exemples. */
(() => {
  const back = (file, label = 'Menu général') => `<a class="fm-back" href="${file}.dc.html"><span aria-hidden="true">‹</span> ${label}</a>`;
  const action = (file, label, secondary = false) => `<a class="fm-action${secondary ? ' fm-action-secondary' : ''}" href="${file}.dc.html">${label}</a>`;
  const row = (file, title, detail) => `<a class="fm-choice fm-row" href="${file}.dc.html"><span><strong>${title}</strong><small>${detail}</small></span><span aria-hidden="true">›</span></a>`;
  // Menu général : les deux guides en portrait aux couleurs de l'univers, puis des liens courts avec une icône.
  const guide = (file, id, detail) => `<a class="fm-menu-guide" href="${file}.dc.html"><img src="{{${id}Url}}" alt=""><strong>{{${id}Name}}</strong><small>${detail}</small></a>`;
  const MENU_ICONS = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/>'
  };
  const iconRow = (file, icon, title) => `<a class="fm-choice fm-row fm-menu-link" href="${file}.dc.html"><span class="fm-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MENU_ICONS[icon]}</svg></span><strong>${title}</strong><span aria-hidden="true">›</span></a>`;
  const person = (id, text) => `<div class="fm-person-dialogue"><img class="fm-person" src="{{${id}Url}}" alt="{{${id}Name}}"><p class="fm-speech fm-window">${text}</p></div>`;
  const page = (title, body, footer = '', returnFile = 'Menu', returnLabel = 'Menu général') => `<div class="fm-page" style="background:var(--fm-background)"><header class="fm-page-header">${back(returnFile, returnLabel)}<h1>${title}</h1></header><main class="fm-page-body">${body}</main>${footer ? `<footer class="fm-page-footer">${footer}</footer>` : ''}</div>`;
  const simple = '\nclass Component extends DCLogic { renderVals() { return {}; } }\n';
  const tracks = [
    { id: 'analyse', title: 'Analyser et concevoir', study: 'Sciences et numérique', job: 'Recherche, ingénierie, développement', why: 'Explorer comment les choses fonctionnent et résoudre des problèmes.' },
    { id: 'creation', title: 'Créer et imaginer', study: 'Arts, design et communication', job: 'Illustration, conception, création de contenus', why: 'Donner forme à des idées et réaliser quelque chose de personnel.' },
    { id: 'relation', title: 'Aider et transmettre', study: 'Éducation et sciences humaines', job: 'Enseignement, médiation, accompagnement', why: 'Échanger, expliquer et comprendre les besoins des autres.' }
  ];
  const trackTemplate = `<sc-for list="{{tracks}}" as="t"><article class="fm-track"><h3>{{t.title}}</h3><p>{{t.why}}</p><dl><dt>Études à explorer</dt><dd>{{t.study}}</dd><dt>Activités professionnelles</dt><dd>{{t.job}}</dd></dl></article></sc-for>`;

  const welcome = {
    file: 'Bienvenue', id: 'bienvenue', title: 'Accueil de Flamel', group: 'Parcours élève',
    desc: 'Premier lancement aux couleurs de Flamel, puis choix de l’univers. Aux visites suivantes, l’accueil retrouve le dernier univers choisi et permet d’en changer.',
    tpl: `<div class="fm-page" style="background:var(--fm-background)"><header class="fm-page-header"><span class="fm-small">Les quêtes du savoir</span><strong class="fm-display">Flamel</strong></header><main class="fm-page-body fm-welcome"><div class="fm-welcome-portrait" style="display:grid;place-items:center"><sc-if value="{{noWorldChoice}}"><span data-flamel-brand="compact">Flamel</span></sc-if><sc-if value="{{hasWorldChoice}}"><img class="fm-welcome-portrait" src="{{flamelUrl}}" alt="{{flamelName}}"></sc-if></div><span class="fm-small">Apprendre · S’orienter · Se former</span><h1>Chaque savoir<br>ouvre un monde.</h1><p>Transforme tes cours en aventures. Découvre tes forces et les chemins qui te donnent envie d’avancer.</p><sc-if value="{{hasWorldChoice}}"><div class="fm-welcome-world"><img src="{{worldIcon}}" alt=""><span>Ton univers<strong>{{worldName}}</strong></span></div></sc-if></main><footer class="fm-page-footer"><sc-if value="{{noProfile}}">${action('Main', 'Commencer')}</sc-if><sc-if value="{{hasProfile}}">${action('Menu', 'Retrouver mon espace')}</sc-if><sc-if value="{{hasWorldChoice}}"><a class="fm-text-link" href="Main.dc.html">Changer d’univers</a></sc-if><a class="fm-text-link" href="Prof.dc.html">Je suis professeur</a></footer></div>`,
    code: simple
  };

  const universe = {
    file: 'Main', id: 'main', title: 'Choix de l’univers', group: 'Parcours élève',
    desc: 'Choisir un univers prêt à jouer avant de rencontrer Nicolas Flamel. Ce choix reste modifiable et conserve les cours, la progression, les compétences et les succès.',
    tpl: page('Choisis ton univers', `<p>Choisis le monde où tes cours deviendront des aventures</p><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px" role="group" aria-label="Univers prêts à jouer"><sc-for list="{{worlds}}" as="w"><button type="button" class="fm-world-tile" style="{{w.style}}" aria-pressed="{{w.pressed}}" onclick="{{w.pick}}"><span class="fm-world-thumb"><img src="{{w.thumb}}" alt=""></span><span class="fm-world-name">{{w.name}}</span></button></sc-for></div><p class="fm-small">Tes cours, ta progression, tes compétences et tes succès sont conservés quand tu changes d’univers.</p>`, '<a class="fm-action" href="{{worldNext}}" onclick="{{confirmWorld}}">Continuer dans {{worldName}}</a>', 'Bienvenue', 'Accueil'),
    code: simple
  };

  const profile = {
    file: 'CreationProfil', id: 'creation-profil', title: 'Créer mon profil', group: 'Parcours élève',
    desc: 'Après le tutoriel : renseigner un pseudo obligatoire, son âge et son niveau. L’avatar est facultatif. Le profil donne ensuite accès au menu général.',
    tpl: page('Ton profil', `<p>Comment souhaites-tu commencer ton aventure ?</p><form id="flamel-profile" style="display:flex;flex-direction:column;gap:16px"><label class="fm-field-label" for="profile-nickname">Pseudo (obligatoire)</label><input class="fm-field" id="profile-nickname" name="nickname" value="{{nickname}}" required maxlength="30" autocomplete="nickname"><label class="fm-field-label" for="profile-age">Âge</label><select class="fm-field" id="profile-age" name="age" required><sc-for list="{{ages}}" as="a"><option value="{{a.value}}" selected="{{a.selected}}">{{a.label}}</option></sc-for></select><label class="fm-field-label" for="profile-level">Niveau</label><select class="fm-field" id="profile-level" name="level" required><sc-for list="{{levels}}" as="l"><option value="{{l.value}}" selected="{{l.selected}}">{{l.value}}</option></sc-for></select><label class="fm-field-label" for="profile-avatar">Avatar (facultatif)</label><select class="fm-field" id="profile-avatar" name="avatar"><option value="" selected="{{noAvatar}}">Sans avatar</option><option value="explorer" selected="{{hasAvatar}}">Aventurier de mon univers</option></select><p class="fm-small">Ton âge et ton niveau aident Flamel à adapter ses explications.</p><button type="submit" class="fm-action" onclick="{{saveProfile}}">Accéder au menu général</button></form>`, '', 'Accueil', 'Tutoriel'),
    code: simple
  };

  const menu = {
    file: 'Menu', id: 'menu', title: 'Menu général', group: 'Parcours élève',
    desc: 'Point d’entrée permanent : réviser, reprendre une aventure, faire le point avec Flamel ou consulter Sybille sans avoir à terminer une aventure.',
    tpl: page('Bonjour {{displayName}}', `<div class="fm-menu-world fm-window"><img src="{{worldIcon}}" alt=""><div><h2>{{worldName}}</h2><a class="fm-text-link" href="Main.dc.html">Changer d’univers</a></div></div>${action('Scan', 'Réviser un cours')}<div class="fm-menu-guides">${guide('Flamel', 'flamel', 'Mes progrès')}${guide('Orientation', 'advisor', 'Mon orientation')}</div><nav class="fm-menu-links" aria-label="Menu général">${iconRow('Hub', 'map', 'Reprendre l’aventure')}${iconRow('Profil', 'profile', 'Mon profil')}${iconRow('Accueil', 'replay', 'Revoir le tutoriel')}</nav>`, '', 'Bienvenue', 'Accueil'),
    code: simple
  };

  const flamel = {
    file: 'Flamel', id: 'flamel', title: 'Entretien avec Nicolas Flamel', group: 'Entretiens & orientation',
    desc: 'Un entretien d’apprentissage : repérer ses forces, exprimer une difficulté, demander un conseil ou choisir un cours à réviser. Les échanges et le bilan illustrent le profil de Lina.',
    tpl: page('Nicolas Flamel', `<span class="fm-small">Ton compagnon d’apprentissage</span>${person('flamel', '{{intro}}')}<section class="fm-track"><h2>Ce que tu sais déjà faire</h2><p>Raisonner par étapes et persévérer face à une difficulté.</p><p class="fm-small">À travailler : expliquer pourquoi une formule s’applique. D’après les aventures de Lina.</p></section><div class="fm-options" aria-label="Sujet de l’entretien"><sc-for list="{{topics}}" as="t"><button type="button" class="fm-choice fm-row" aria-pressed="{{t.selected}}" onclick="{{t.pick}}"><span><strong>{{t.label}}</strong><small>{{t.detail}}</small></span><span aria-hidden="true">›</span></button></sc-for></div><section class="fm-conversation" aria-live="polite"><h2>{{question}}</h2><sc-if value="{{courseMode}}"><p>Théorème de Pythagore · Mathématiques</p>${action('Lecon', 'Revoir ce cours', true)}<a class="fm-text-link" href="Scan.dc.html">Choisir ou envoyer un autre cours</a></sc-if><sc-if value="{{showInput}}"><label class="fm-field-label" for="flamel-answer">{{inputLabel}}</label><textarea class="fm-interview-input" id="flamel-answer" rows="3" placeholder="Écris ce que tu aimerais partager…">{{answer}}</textarea><button type="button" class="fm-action" onclick="{{send}}">Partager avec Flamel</button></sc-if><sc-if value="{{hasReply}}"><p class="fm-user-message">{{answer}}</p><p class="fm-speech">{{reply}}</p></sc-if><sc-if value="{{hasError}}"><p role="alert" class="fm-small">Écris quelques mots pour poursuivre l’entretien.</p></sc-if></section>`, action('Menu', 'Revenir au menu général', true)),
    code: `
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { topic: 'skills', answer: '', reply: '', error: false }; }
  renderVals() {
    const topics = [
      { id: 'skills', label: 'Faire le point sur mes compétences', detail: 'Reconnaître mes forces et mes difficultés', question: 'Dans quelles activités te sens-tu à l’aise ?', inputLabel: 'Tes atouts et ce que tu aimerais travailler' },
      { id: 'course', label: 'Choisir un cours à réviser', detail: 'Préparer une révision ciblée', question: 'Un cours en particulier à retravailler ?' },
      { id: 'advice', label: 'Recevoir un conseil', detail: 'Trouver une façon de progresser', question: 'Qu’est-ce qui te freine en ce moment ?', inputLabel: 'Ta question ou ta difficulté' }
    ];
    const topic = topics.find((t) => t.id === this.state.topic);
    return {
      intro: 'Bonjour Lina. Tes aventures donnent des indices sur tes forces. Parlons aussi de ce que tu aimes et de ce que tu souhaites travailler.',
      question: topic.question, inputLabel: topic.inputLabel,
      topics: topics.map((t) => ({ ...t, selected: t.id === topic.id ? 'true' : 'false', pick: () => this.setState({ topic: t.id, answer: '', reply: '', error: false }) })),
      courseMode: topic.id === 'course', showInput: topic.id !== 'course' && !this.state.reply,
      answer: this.state.answer, reply: this.state.reply, hasReply: !!this.state.reply, hasError: this.state.error,
      send: (event) => {
        const answer = event.currentTarget.closest('.fm-page').querySelector('#flamel-answer').value.trim();
        if (!answer) { this.setState({ error: true }); return; }
        this.setState({ answer, error: false, reply: topic.id === 'skills'
          ? 'Merci pour ce que tu partages. Croisons ton ressenti avec tes réussites : choisis un exemple que tu sais expliquer, puis une étape sur laquelle tu souhaites t’entraîner.'
          : 'Essaie une courte séance : explique la notion avec tes mots, vérifie avec un exemple, puis teste-toi sans le cours. Nous pouvons choisir ensemble un cours à retravailler.' });
      }
    };
  }
}`
  };

  const interest = {
    file: 'Interet', id: 'interet', title: 'Sybille · explorer un centre d’intérêt', group: 'Entretiens & orientation',
    desc: 'Exprimer librement un sujet qui attire, préciser ce que l’on aime y faire et explorer plusieurs familles d’études et d’activités. Les pistes de cette maquette sont illustratives.',
    tpl: page('Explorer une envie', `${person('advisor', 'Un sujet te passionne ? Raconte-moi ce qui t’attire. Nous chercherons plusieurs façons de l’explorer.')}<label class="fm-field-label" for="interest-topic">Ce qui m’intéresse</label><textarea class="fm-interview-input" id="interest-topic" rows="3" placeholder="Par exemple : les jeux vidéo, le dessin, la nature…">{{topic}}</textarea><h2>Ce qui me plaît surtout</h2><div class="fm-options" role="radiogroup" aria-label="Ce qui me plaît dans ce sujet"><sc-for list="{{motives}}" as="m"><button type="button" class="fm-choice fm-row" role="radio" aria-checked="{{m.selected}}" onclick="{{m.pick}}"><span>{{m.label}}</span><span aria-hidden="true">{{m.mark}}</span></button></sc-for></div><button type="button" class="fm-action" onclick="{{explore}}">Explorer des pistes</button><sc-if value="{{hasError}}"><p role="alert">Indique un sujet qui t’intéresse pour continuer.</p></sc-if><section class="fm-conversation" aria-live="polite"><sc-if value="{{hasResults}}"><h2>Autour de « {{submittedTopic}} »</h2><p>Voici des familles à explorer selon ce qui te plaît. Ensemble, on pourra préciser les études accessibles à ton niveau.</p>${trackTemplate}<p class="fm-small">Ces possibilités restent à discuter avec ton professeur principal ou le psy-EN.</p>${action('Questionnaire', 'Affiner avec le QCM', true)}</sc-if></section>`, action('Orientation', 'Revenir aux conseils de Sybille', true), 'Orientation', 'Sybille'),
    code: `
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { topic: '', motive: 'analyse', submittedTopic: '', error: false }; }
  renderVals() {
    const tracks = ${JSON.stringify(tracks)};
    return {
      topic: this.state.topic, submittedTopic: this.state.submittedTopic, hasResults: !!this.state.submittedTopic, hasError: this.state.error,
      tracks: [...tracks].sort((a, b) => Number(b.id === this.state.motive) - Number(a.id === this.state.motive)),
      motives: [['analyse', 'Comprendre et résoudre'], ['creation', 'Créer et imaginer'], ['relation', 'Partager et aider']].map(([id, label]) => ({
        label, selected: id === this.state.motive ? 'true' : 'false', mark: id === this.state.motive ? '●' : '○',
        pick: (event) => {
          const topic = event.currentTarget.closest('.fm-page').querySelector('#interest-topic').value;
          this.setState({ motive: id, topic, submittedTopic: '', error: false });
        }
      })),
      explore: (event) => {
        const topic = event.currentTarget.closest('.fm-page').querySelector('#interest-topic').value.trim();
        this.setState({ topic, submittedTopic: topic, error: !topic });
      }
    };
  }
}`
  };

  const questionnaire = {
    file: 'Questionnaire', id: 'questionnaire', title: 'Sybille · QCM d’orientation', group: 'Entretiens & orientation',
    desc: 'Exemple court de QCM facultatif : répondre, revenir sur un choix, puis consulter une synthèse avec plusieurs domaines à explorer. Il s’agit de préférences, sans bonne ou mauvaise réponse.',
    tpl: page('Mieux te connaître', `${person('advisor', '{{intro}}')}<sc-if value="{{inProgress}}"><div class="fm-question-progress"><span>{{progress}}</span><span class="fm-small">Tu peux t’arrêter à tout moment.</span></div><div class="fm-progress-track" aria-hidden="true"><span style="{{progressStyle}}"></span></div><section class="fm-conversation"><h2 id="orientation-question">{{question}}</h2><div role="radiogroup" aria-labelledby="orientation-question"><sc-for list="{{options}}" as="o"><button type="button" class="fm-choice fm-row" role="radio" aria-checked="{{o.selected}}" onclick="{{o.pick}}"><span>{{o.label}}</span><span aria-hidden="true">{{o.mark}}</span></button></sc-for></div></section><p class="fm-small">Aucune bonne ou mauvaise réponse : choisis ce qui te ressemble le plus.</p><div class="fm-question-actions"><button type="button" class="fm-action fm-action-secondary" onclick="{{previous}}" disabled="{{isFirst}}">Précédent</button><button type="button" class="fm-action" onclick="{{next}}" disabled="{{hasNoAnswer}}">{{nextLabel}}</button></div></sc-if><sc-if value="{{finished}}"><section class="fm-conversation" aria-live="polite"><h2>Des pistes à explorer</h2><p>Ces domaines ressortent de tes préférences. Ton niveau, tes envies et tes expériences permettront de préciser les prochaines étapes.</p>${trackTemplate}<p class="fm-small">Plusieurs chemins restent ouverts. Échange avec ton professeur principal ou le psy-EN pour les approfondir.</p><button type="button" class="fm-action fm-action-secondary" onclick="{{restart}}">Reprendre le questionnaire</button></section></sc-if>`, action('Orientation', 'Revenir à Sybille', true), 'Orientation', 'Sybille'),
    code: `
class Component extends DCLogic {
  constructor(p) { super(p); this.state = { step: 0, answers: [], finished: false }; }
  renderVals() {
    const questions = [
      { text: 'Quelle activité te donne le plus envie de commencer ?', choices: ['Résoudre une énigme', 'Imaginer une histoire ou une image', 'Aider quelqu’un à comprendre'] },
      { text: 'Dans un projet, qu’aimes-tu faire en premier ?', choices: ['Chercher comment cela fonctionne', 'Proposer des idées originales', 'Écouter les besoins de chacun'] },
      { text: 'Quelle expérience aimerais-tu essayer ?', choices: ['Construire et tester une solution', 'Créer une œuvre ou un objet', 'Animer un atelier en groupe'] },
      { text: 'Qu’aimerais-tu retrouver dans tes études ?', choices: ['Des problèmes à analyser', 'De la place pour inventer', 'Des échanges et de la transmission'] }
    ];
    const tracks = ${JSON.stringify(tracks)};
    const step = this.state.step, answer = this.state.answers[step];
    const scores = tracks.map((track, index) => ({ ...track, score: this.state.answers.filter((value) => value === index).length }));
    const selected = (index) => { const answers = [...this.state.answers]; answers[step] = index; this.setState({ answers }); };
    return {
      intro: this.state.finished ? 'Merci pour tes réponses. Voici plusieurs domaines à explorer, à croiser avec tes envies et ton parcours.' : 'Prenons le temps de préciser tes envies. Ce questionnaire est facultatif et sert à ouvrir des possibilités.',
      inProgress: !this.state.finished, finished: this.state.finished,
      progress: 'Question ' + (step + 1) + ' sur ' + questions.length,
      progressStyle: 'display:block;height:100%;background:var(--fm-accent);width:' + ((step + 1) / questions.length * 100) + '%',
      question: questions[step].text, isFirst: step === 0, hasNoAnswer: answer === undefined,
      options: questions[step].choices.map((label, index) => ({ label, selected: answer === index ? 'true' : 'false', mark: answer === index ? '●' : '○', pick: () => selected(index) })),
      nextLabel: step === questions.length - 1 ? 'Voir mes pistes' : 'Suivant',
      previous: () => { if (step > 0) this.setState({ step: step - 1 }); },
      next: () => { if (answer === undefined) return; this.setState(step === questions.length - 1 ? { finished: true } : { step: step + 1 }); },
      restart: () => this.setState({ step: 0, answers: [], finished: false }),
      tracks: scores.sort((a, b) => b.score - a.score).slice(0, 2)
    };
  }
}`
  };

  globalThis.prepareFlamelInterviews = (screens) => {
    const get = (id) => {
      const screen = screens.find((entry) => entry.id === id);
      if (!screen) throw new Error(`Écran requis pour les entretiens absent : ${id}`);
      return screen;
    };
    const tutorial = get('accueil');
    screens.splice(screens.indexOf(get('main')), 1);
    screens.splice(screens.indexOf(tutorial), 1);
    screens.unshift(welcome, universe, tutorial, profile, menu);
    tutorial.title = 'Tutoriel avec Nicolas Flamel';
    tutorial.desc = 'Nicolas Flamel présente les cours, la classe et les aventures dans l’univers déjà choisi. Le profil se renseigne ensuite ; le tutoriel peut être passé ou rejoué depuis le menu.';
    tutorial.tpl = tutorial.tpl.replace('  <div style="display: flex; justify-content: center;', '  <a class="fm-text-link" href="{{tutorialNext}}">Passer le tutoriel</a>\n  <div style="display: flex; justify-content: center;');
    tutorial.tpl = tutorial.tpl.replace('href="Main.dc.html"', 'href="{{tutorialNext}}"').replace('Choisir mon univers', 'Continuer');
    tutorial.code = tutorial.code.replace('Crée ton compte', 'Un profil à ta mesure')
      .replace('Donne-moi ton pseudo, ton âge et ta classe. Je saurai te parler à ta mesure et doser la difficulté.', 'Après ce tutoriel, choisis ton pseudo et indique ton âge et ton niveau. Ton avatar est facultatif.')
      .replace('Choisis ton univers, puis entre au QG : mes amis t\'y enseignent les notions avant les combats.', 'Ton univers est déjà choisi. Au QG, mes amis t\'enseignent les notions avant les combats. Tu peux changer de monde depuis le menu sans perdre tes acquis.');
    const orientation = get('orientation');
    orientation.title = 'Sybille · conseils selon mon profil';
    orientation.group = 'Entretiens & orientation';
    orientation.desc = 'Conseils spontanés selon les réussites, les goûts et le niveau. Deux accès complémentaires : exprimer un centre d’intérêt ou affiner avec un QCM facultatif. Les profils et pistes sont des exemples.';
    orientation.tpl = orientation.tpl.replace('href="Hub.dc.html" aria-label="Retour au QG"', 'href="Menu.dc.html" aria-label="Retour au menu général"');
    orientation.tpl = orientation.tpl.replace('  <section aria-labelledby="orientation-steps"', `<nav class="fm-orientation-paths" aria-label="Explorer mon orientation">${row('Interet', 'J’ai un centre d’intérêt', 'Explorer des pistes à partir de mes envies')}${row('Questionnaire', 'Affiner avec un QCM', 'Un questionnaire facultatif pour préciser mes pistes')}</nav>\n  <section aria-labelledby="orientation-steps"`);
    orientation.tpl = orientation.tpl.replace('<button type="button" class="fm-row"', '<button type="button" onclick="{{p.open}}" class="fm-row"');
    orientation.tpl = orientation.tpl.replace('  <p style="margin: auto 0 0;', '  <sc-if value="{{hasDetail}}"><section class="fm-track" aria-live="polite"><h2>{{detailTitle}}</h2><p>{{detailText}}</p><button type="button" class="fm-text-link" onclick="{{closeDetail}}">Fermer le détail</button></section></sc-if>\n  <p style="margin: auto 0 0;');
    orientation.code = orientation.code.replace("this.state = { who: 'eleve' };", "this.state = { who: 'eleve', detail: null };");
    orientation.code = orientation.code.replace('      ...data,', `      ...data,
      pistes: data.pistes.map((p) => ({ ...p, open: () => this.setState({ detail: p }) })),
      hasDetail: !!this.state.detail,
      detailTitle: this.state.detail?.name || '',
      detailText: this.state.detail ? this.state.detail.desc + ' Cette piste est proposée à partir de ton niveau et de tes points forts ; parlons aussi de ce qui t’attire pour la préciser.' : '',
      closeDetail: () => this.setState({ detail: null }),`);
    orientation.code = orientation.code.replace('this.setState({ who: id })', 'this.setState({ who: id, detail: null })');
    screens.splice(screens.indexOf(orientation), 0, flamel);
    screens.splice(screens.indexOf(orientation) + 1, 0, interest, questionnaire);
    for (const id of ['hub', 'profil']) {
      const screen = get(id);
      screen.tpl = screen.tpl.replace('href="Main.dc.html"', 'href="Menu.dc.html"');
    }
  };
})();
