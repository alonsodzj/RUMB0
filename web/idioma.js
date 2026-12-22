/* Idioma de la web: el primero de los del navegador que esté traducido; si no hay ninguno, inglés.
   Los textos se escriben en español en el HTML y en el código, y aquí están sus traducciones, con el texto español como clave.
   Va en el <head>, antes que nada: traduce el HTML según se lee, así que nunca se ve en otro idioma.
   Idioma.t('{x} minutos', {x: 5}) para los textos del código; Idioma.fin() cuando el HTML ya está. */
const Idioma = (() => {
const TEXTOS = {
en: {
  'Globo con tu ruta de vuelo': 'Globe with your flight route', 'Vista desde la ventanilla del avión': 'View from the plane window', 'El proyecto': 'About the project',
  'Sales de': 'From', 'Concentración': 'Focus', 'Llegas a': 'To', 'Tarea': 'Task', 'Cuaderno': 'Logbook', 'Comprar café': 'Buy a coffee', 'Preparar despegue': 'Prepare for takeoff', 'Minutos de concentración': 'Minutes of focus', 'Opcional': 'Optional',
  'Invítame a un café': 'Buy me a coffee', 'Si te gusta': 'If you like', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': ', you can make a voluntary donation. Payment is handled by Buy Me a Coffee, which opens in a new tab.', 'Ir a Buy Me a Coffee': 'Go to Buy Me a Coffee',
  'Salida': 'Departure', 'Volver al plan': 'Back to planning', 'Vuelo en curso': 'Flight in progress', 'Altitud': 'Altitude', 'Velocidad': 'Speed', 'Faltan': 'Remaining', 'Volumen de cada sonido': 'Volume of each sound',
  'Pausar': 'Pause', 'Reanudar': 'Resume', 'Datos del vuelo': 'Flight data', 'Centrar en el avión': 'Follow the plane', 'Ver globo entero': 'Show the whole globe', 'Ver por la ventanilla': 'Look out of the window', 'Volver al globo': 'Back to the globe', 'Sonido': 'Sound', 'Pantalla completa': 'Full screen', 'Abandonar': 'Abandon flight', 'Pulsa otra vez para abandonar': 'Press again to abandon',
  'minutos de concentración': 'minutes of focus', 'minuto de concentración': 'minute of focus', 'Preparar otro vuelo': 'Plan another flight', 'Descansar 5 minutos': 'Rest for 5 minutes', 'Cuaderno de vuelo': 'Flight logbook', 'Cerrar': 'Close',
  '{x} minutos': '{x} minutes', '1 (prueba)': '1 (test)', '{de} a {a}': '{de} to {a}', 'En espera {x}': 'On hold {x}', '{x} a {a}': '{x} to {a}',
  'En espera, el tiempo está parado': 'On hold, the timer is paused', 'Despegando de {de}': 'Taking off from {de}', 'Subiendo': 'Climbing', 'Aterrizando en {en}': 'Landing in {en}', 'Bajando hacia {a}': 'Descending to {a}', 'En crucero hacia {a}': 'Cruising to {a}',
  'Has llegado a {a}': 'You have arrived in {en}', '{x} km desde {de}.': '{x} km from {de}.', 'Escala en {en}': 'Stopover in {en}', 'Levántate, estira y vuelve cuando suene el aviso.': 'Stand up, stretch and come back when you hear the chime.', 'de descanso': 'of rest', '{x} de escala': '{x} of stopover', 'La escala ha terminado': 'The stopover is over', 'Fin de la escala': 'Stopover over',
  'Motores': 'Engines', 'Cabina': 'Cabin', 'Viento': 'Wind', 'Lluvia': 'Rain', 'Avisos': 'Chimes',
  '{n} vuelo, {m} min y {x} km': '{n} flight, {m} min and {x} km', '{n} vuelos, {m} min y {x} km': '{n} flights, {m} min and {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'No flights yet. Your completed routes will be listed here and drawn on the globe.', 'Borrar': 'Delete', 'Borrar {x}': 'Delete {x}',
  'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'Your browser does not support WebGL 2, which is needed to draw the globe.',
  'Tarjeta de embarque': 'Boarding pass', 'Vuelo {x}': 'Flight {x}', 'Sale': 'Departs', 'Llega': 'Arrives', 'Distancia': 'Distance', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Tear the boarding pass: swipe down or up along the perforated line, or press Enter',
  'Preparar el despegue': 'Prepare for takeoff', 'Sensores': 'Sensors', 'Tren': 'Gear', 'Retirar la cinta: {x}': 'Remove the ribbon: {x}', 'Retira las tres cintas': 'Remove the three ribbons', 'Quedan dos cintas': 'Two ribbons left', 'Queda una cinta': 'One ribbon left', 'Avión listo': 'Plane ready', 'Saltar': 'Skip',
  'Palanca de potencia': 'Thrust lever', 'Ralentí': 'Idle', 'Rodaje': 'Taxi', 'Subida': 'Climb', 'Despegue': 'Takeoff', 'Sube de muesca en muesca': 'Push up notch by notch', 'Cada posición encaja con un clic': 'Each position clicks into place', 'Motor {x}': 'Engine {x}', 'Potencia de despegue': 'Takeoff thrust', 'Soltando frenos': 'Releasing brakes', 'Empuja las palancas': 'Push the levers', 'El tiempo empieza al despegar': 'The timer starts at takeoff',
  'Persiana': 'Window shade', 'Persiana subida': 'Open', 'Persiana bajada': 'Closed', 'Bajada al {x}': '{x} closed',
  'Buscar ciudad': 'Search city', 'Ninguna ciudad coincide': 'No matching city', 'Tipo de lluvia': 'Type of rain', 'Cristal': 'Glass', 'Llovizna': 'Drizzle', 'Ventanilla': 'Window', 'Chaparrón': 'Downpour', 'Refugio': 'Shelter', 'Tormenta': 'Storm',
  'Esta página no existe.': 'This page does not exist.', 'Volver a RUMB0': 'Back to RUMB0'
},
fr: {
  'Globo con tu ruta de vuelo': 'Globe avec votre itinéraire de vol', 'Vista desde la ventanilla del avión': 'Vue depuis le hublot', 'El proyecto': 'Le projet',
  'Sales de': 'Départ', 'Concentración': 'Concentration', 'Llegas a': 'Arrivée', 'Tarea': 'Tâche', 'Cuaderno': 'Carnet', 'Comprar café': 'Offrir un café', 'Preparar despegue': 'Préparer le décollage', 'Minutos de concentración': 'Minutes de concentration', 'Opcional': 'Facultatif',
  'Invítame a un café': 'Offrez-moi un café', 'Si te gusta': 'Si vous aimez', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': ', vous pouvez faire un don. Le paiement se fait sur Buy Me a Coffee, qui s’ouvre dans un nouvel onglet.', 'Ir a Buy Me a Coffee': 'Aller sur Buy Me a Coffee',
  'Salida': 'Départ', 'Volver al plan': 'Retour au plan', 'Vuelo en curso': 'Vol en cours', 'Altitud': 'Altitude', 'Velocidad': 'Vitesse', 'Faltan': 'Restant', 'Volumen de cada sonido': 'Volume de chaque son',
  'Pausar': 'Pause', 'Reanudar': 'Reprendre', 'Datos del vuelo': 'Données de vol', 'Centrar en el avión': 'Centrer sur l’avion', 'Ver globo entero': 'Voir le globe entier', 'Ver por la ventanilla': 'Regarder par le hublot', 'Volver al globo': 'Revenir au globe', 'Sonido': 'Son', 'Pantalla completa': 'Plein écran', 'Abandonar': 'Abandonner', 'Pulsa otra vez para abandonar': 'Appuyez encore pour abandonner',
  'minutos de concentración': 'minutes de concentration', 'minuto de concentración': 'minute de concentration', 'Preparar otro vuelo': 'Préparer un autre vol', 'Descansar 5 minutos': 'Pause de 5 minutes', 'Cuaderno de vuelo': 'Carnet de vol', 'Cerrar': 'Fermer',
  '{x} minutos': '{x} minutes', '1 (prueba)': '1 (test)', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': 'En attente {x}', '{x} a {a}': '{x} – {n2}',
  'En espera, el tiempo está parado': 'En attente, le temps est arrêté', 'Despegando de {de}': 'Décollage {de}', 'Subiendo': 'Montée', 'Aterrizando en {en}': 'Atterrissage {en}', 'Bajando hacia {a}': 'Descente vers {n2}', 'En crucero hacia {a}': 'En croisière vers {n2}',
  'Has llegado a {a}': 'Vous êtes arrivé {a}', '{x} km desde {de}.': '{x} km depuis {n1}.', 'Escala en {en}': 'Escale {en}', 'Levántate, estira y vuelve cuando suene el aviso.': 'Levez-vous, étirez-vous et revenez au signal sonore.', 'de descanso': 'de pause', '{x} de escala': '{x} d’escale', 'La escala ha terminado': 'L’escale est terminée', 'Fin de la escala': 'Fin de l’escale',
  'Motores': 'Moteurs', 'Cabina': 'Cabine', 'Viento': 'Vent', 'Lluvia': 'Pluie', 'Avisos': 'Signaux',
  '{n} vuelo, {m} min y {x} km': '{n} vol, {m} min et {x} km', '{n} vuelos, {m} min y {x} km': '{n} vols, {m} min et {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'Aucun vol pour l’instant. Vos trajets terminés apparaîtront ici et sur le globe.', 'Borrar': 'Supprimer', 'Borrar {x}': 'Supprimer {x}',
  'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'Votre navigateur ne prend pas en charge WebGL 2, nécessaire pour dessiner le globe.',
  'Tarjeta de embarque': 'Carte d’embarquement', 'Vuelo {x}': 'Vol {x}', 'Sale': 'Départ', 'Llega': 'Arrivée', 'Distancia': 'Distance', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Déchirer la carte : glissez le long de la ligne perforée, vers le bas ou vers le haut, ou appuyez sur Entrée',
  'Preparar el despegue': 'Préparer le décollage', 'Sensores': 'Capteurs', 'Tren': 'Train', 'Retirar la cinta: {x}': 'Retirer le ruban : {x}', 'Retira las tres cintas': 'Retirez les trois rubans', 'Quedan dos cintas': 'Encore deux rubans', 'Queda una cinta': 'Encore un ruban', 'Avión listo': 'Avion prêt', 'Saltar': 'Passer',
  'Palanca de potencia': 'Manette des gaz', 'Ralentí': 'Ralenti', 'Rodaje': 'Roulage', 'Subida': 'Montée', 'Despegue': 'Décollage', 'Sube de muesca en muesca': 'Montez cran par cran', 'Cada posición encaja con un clic': 'Chaque position s’enclenche d’un clic', 'Motor {x}': 'Moteur {x}', 'Potencia de despegue': 'Poussée de décollage', 'Soltando frenos': 'Desserrage des freins', 'Empuja las palancas': 'Poussez les manettes', 'El tiempo empieza al despegar': 'Le temps démarre au décollage',
  'Persiana': 'Store', 'Persiana subida': 'Ouvert', 'Persiana bajada': 'Fermé', 'Bajada al {x}': 'Fermé à {x}',
  'Buscar ciudad': 'Chercher une ville', 'Ninguna ciudad coincide': 'Aucune ville trouvée', 'Tipo de lluvia': 'Type de pluie', 'Cristal': 'Vitre', 'Llovizna': 'Bruine', 'Ventanilla': 'Hublot', 'Chaparrón': 'Averse', 'Refugio': 'Abri', 'Tormenta': 'Orage',
  'Esta página no existe.': 'Cette page n’existe pas.', 'Volver a RUMB0': 'Retour à RUMB0'
},
de: {
  'Globo con tu ruta de vuelo': 'Globus mit deiner Flugroute', 'Vista desde la ventanilla del avión': 'Blick aus dem Flugzeugfenster', 'El proyecto': 'Das Projekt',
  'Sales de': 'Von', 'Concentración': 'Fokus', 'Llegas a': 'Nach', 'Tarea': 'Aufgabe', 'Cuaderno': 'Logbuch', 'Comprar café': 'Kaffee kaufen', 'Preparar despegue': 'Start vorbereiten', 'Minutos de concentración': 'Fokuszeit in Minuten', 'Opcional': 'Optional',
  'Invítame a un café': 'Spendier mir einen Kaffee', 'Si te gusta': 'Wenn dir', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': 'gefällt, kannst du freiwillig etwas spenden. Bezahlt wird bei Buy Me a Coffee, das sich in einem neuen Tab öffnet.', 'Ir a Buy Me a Coffee': 'Zu Buy Me a Coffee',
  'Salida': 'Abflug', 'Volver al plan': 'Zurück zur Planung', 'Vuelo en curso': 'Laufender Flug', 'Altitud': 'Höhe', 'Velocidad': 'Tempo', 'Faltan': 'Verbleibend', 'Volumen de cada sonido': 'Lautstärke der einzelnen Klänge',
  'Pausar': 'Pause', 'Reanudar': 'Fortsetzen', 'Datos del vuelo': 'Flugdaten', 'Centrar en el avión': 'Flugzeug zentrieren', 'Ver globo entero': 'Ganzen Globus zeigen', 'Ver por la ventanilla': 'Aus dem Fenster schauen', 'Volver al globo': 'Zurück zum Globus', 'Sonido': 'Ton', 'Pantalla completa': 'Vollbild', 'Abandonar': 'Flug abbrechen', 'Pulsa otra vez para abandonar': 'Zum Abbrechen erneut drücken',
  'minutos de concentración': 'Minuten Fokus', 'minuto de concentración': 'Minute Fokus', 'Preparar otro vuelo': 'Neuen Flug planen', 'Descansar 5 minutos': '5 Minuten Pause', 'Cuaderno de vuelo': 'Flugbuch', 'Cerrar': 'Schließen',
  '{x} minutos': '{x} Minuten', '1 (prueba)': '1 (Test)', '{de} a {a}': '{de} nach {a}', 'En espera {x}': 'Warteschleife {x}', '{x} a {a}': '{x} nach {a}',
  'En espera, el tiempo está parado': 'Warteschleife, die Zeit steht', 'Despegando de {de}': 'Start in {de}', 'Subiendo': 'Steigflug', 'Aterrizando en {en}': 'Landung in {en}', 'Bajando hacia {a}': 'Sinkflug nach {a}', 'En crucero hacia {a}': 'Reiseflug nach {a}',
  'Has llegado a {a}': 'Angekommen in {en}', '{x} km desde {de}.': '{x} km ab {de}.', 'Escala en {en}': 'Zwischenstopp in {en}', 'Levántate, estira y vuelve cuando suene el aviso.': 'Steh auf, streck dich und komm zurück, wenn das Signal ertönt.', 'de descanso': 'Pause', '{x} de escala': '{x} Zwischenstopp', 'La escala ha terminado': 'Der Zwischenstopp ist vorbei', 'Fin de la escala': 'Zwischenstopp vorbei',
  'Motores': 'Triebwerke', 'Cabina': 'Kabine', 'Viento': 'Wind', 'Lluvia': 'Regen', 'Avisos': 'Signale',
  '{n} vuelo, {m} min y {x} km': '{n} Flug, {m} min und {x} km', '{n} vuelos, {m} min y {x} km': '{n} Flüge, {m} min und {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'Noch keine Flüge. Deine abgeschlossenen Routen erscheinen hier und auf dem Globus.', 'Borrar': 'Löschen', 'Borrar {x}': '{x} löschen',
  'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'Dein Browser unterstützt WebGL 2 nicht, das zum Zeichnen des Globus nötig ist.',
  'Tarjeta de embarque': 'Bordkarte', 'Vuelo {x}': 'Flug {x}', 'Sale': 'Abflug', 'Llega': 'Ankunft', 'Distancia': 'Strecke', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Bordkarte abreißen: an der Perforation nach unten oder oben wischen oder Eingabetaste drücken',
  'Preparar el despegue': 'Start vorbereiten', 'Sensores': 'Sensoren', 'Tren': 'Fahrwerk', 'Retirar la cinta: {x}': 'Band entfernen: {x}', 'Retira las tres cintas': 'Zieh drei Bänder ab', 'Quedan dos cintas': 'Noch zwei Bänder', 'Queda una cinta': 'Noch ein Band', 'Avión listo': 'Flugzeug bereit', 'Saltar': 'Überspringen',
  'Palanca de potencia': 'Schubhebel', 'Ralentí': 'Leerlauf', 'Rodaje': 'Rollen', 'Subida': 'Steigflug', 'Despegue': 'Start', 'Sube de muesca en muesca': 'Raste für Raste nach oben', 'Cada posición encaja con un clic': 'Jede Stellung rastet mit einem Klick ein', 'Motor {x}': 'Triebw. {x}', 'Potencia de despegue': 'Startschub', 'Soltando frenos': 'Bremsen werden gelöst', 'Empuja las palancas': 'Schieb die Hebel nach vorn', 'El tiempo empieza al despegar': 'Die Zeit läuft ab dem Start',
  'Persiana': 'Fensterblende', 'Persiana subida': 'Offen', 'Persiana bajada': 'Geschlossen', 'Bajada al {x}': 'Zu {x} geschlossen',
  'Buscar ciudad': 'Stadt suchen', 'Ninguna ciudad coincide': 'Keine passende Stadt', 'Tipo de lluvia': 'Art des Regens', 'Cristal': 'Scheibe', 'Llovizna': 'Niesel', 'Ventanilla': 'Fenster', 'Chaparrón': 'Schauer', 'Refugio': 'Unterstand', 'Tormenta': 'Gewitter',
  'Esta página no existe.': 'Diese Seite gibt es nicht.', 'Volver a RUMB0': 'Zurück zu RUMB0'
},
it: {
  'Globo con tu ruta de vuelo': 'Globo con la tua rotta', 'Vista desde la ventanilla del avión': 'Vista dal finestrino dell’aereo', 'El proyecto': 'Il progetto',
  'Sales de': 'Partenza', 'Concentración': 'Concentrazione', 'Llegas a': 'Arrivo', 'Tarea': 'Attività', 'Cuaderno': 'Diario', 'Comprar café': 'Offri un caffè', 'Preparar despegue': 'Prepara il decollo', 'Minutos de concentración': 'Minuti di concentrazione', 'Opcional': 'Facoltativa',
  'Invítame a un café': 'Offrimi un caffè', 'Si te gusta': 'Se ti piace', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': ', puoi fare una donazione volontaria. Si paga su Buy Me a Coffee, che si apre in un’altra scheda.', 'Ir a Buy Me a Coffee': 'Vai a Buy Me a Coffee',
  'Salida': 'Partenza', 'Volver al plan': 'Torna al piano', 'Vuelo en curso': 'Volo in corso', 'Altitud': 'Altitudine', 'Velocidad': 'Velocità', 'Faltan': 'Mancano', 'Volumen de cada sonido': 'Volume di ogni suono',
  'Pausar': 'Pausa', 'Reanudar': 'Riprendi', 'Datos del vuelo': 'Dati di volo', 'Centrar en el avión': 'Centra sull’aereo', 'Ver globo entero': 'Mostra tutto il globo', 'Ver por la ventanilla': 'Guarda dal finestrino', 'Volver al globo': 'Torna al globo', 'Sonido': 'Suono', 'Pantalla completa': 'Schermo intero', 'Abandonar': 'Abbandona', 'Pulsa otra vez para abandonar': 'Premi di nuovo per abbandonare',
  'minutos de concentración': 'minuti di concentrazione', 'minuto de concentración': 'minuto di concentrazione', 'Preparar otro vuelo': 'Prepara un altro volo', 'Descansar 5 minutos': 'Riposa 5 minuti', 'Cuaderno de vuelo': 'Diario di volo', 'Cerrar': 'Chiudi',
  '{x} minutos': '{x} minuti', '1 (prueba)': '1 (prova)', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': 'In attesa {x}', '{x} a {a}': '{x} – {n2}',
  'En espera, el tiempo está parado': 'In attesa, il tempo è fermo', 'Despegando de {de}': 'Decollo {de}', 'Subiendo': 'In salita', 'Aterrizando en {en}': 'Atterraggio {en}', 'Bajando hacia {a}': 'In discesa verso {n2}', 'En crucero hacia {a}': 'In crociera verso {n2}',
  'Has llegado a {a}': 'Benvenuto {a}', '{x} km desde {de}.': '{x} km {de}.', 'Escala en {en}': 'Scalo {en}', 'Levántate, estira y vuelve cuando suene el aviso.': 'Alzati, fai stretching e torna quando senti l’avviso.', 'de descanso': 'di riposo', '{x} de escala': '{x} di scalo', 'La escala ha terminado': 'Lo scalo è finito', 'Fin de la escala': 'Fine dello scalo',
  'Motores': 'Motori', 'Cabina': 'Cabina', 'Viento': 'Vento', 'Lluvia': 'Pioggia', 'Avisos': 'Avvisi',
  '{n} vuelo, {m} min y {x} km': '{n} volo, {m} min e {x} km', '{n} vuelos, {m} min y {x} km': '{n} voli, {m} min e {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'Ancora nessun volo. Le rotte completate appariranno qui e sul globo.', 'Borrar': 'Elimina', 'Borrar {x}': 'Elimina {x}',
  'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'Il tuo browser non supporta WebGL 2, necessario per disegnare il globo.',
  'Tarjeta de embarque': 'Carta d’imbarco', 'Vuelo {x}': 'Volo {x}', 'Sale': 'Parte', 'Llega': 'Arriva', 'Distancia': 'Distanza', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Strappa la carta: scorri lungo la linea perforata, verso il basso o verso l’alto, oppure premi Invio',
  'Preparar el despegue': 'Prepara il decollo', 'Sensores': 'Sensori', 'Tren': 'Carrello', 'Retirar la cinta: {x}': 'Togli il nastro: {x}', 'Retira las tres cintas': 'Togli i tre nastri', 'Quedan dos cintas': 'Restano due nastri', 'Queda una cinta': 'Resta un nastro', 'Avión listo': 'Aereo pronto', 'Saltar': 'Salta',
  'Palanca de potencia': 'Manetta di potenza', 'Ralentí': 'Minimo', 'Rodaje': 'Rullaggio', 'Subida': 'Salita', 'Despegue': 'Decollo', 'Sube de muesca en muesca': 'Sali tacca per tacca', 'Cada posición encaja con un clic': 'Ogni posizione scatta con un clic', 'Motor {x}': 'Motore {x}', 'Potencia de despegue': 'Potenza di decollo', 'Soltando frenos': 'Rilascio dei freni', 'Empuja las palancas': 'Spingi le manette', 'El tiempo empieza al despegar': 'Il tempo parte al decollo',
  'Persiana': 'Tendina', 'Persiana subida': 'Aperta', 'Persiana bajada': 'Chiusa', 'Bajada al {x}': 'Chiusa al {x}',
  'Buscar ciudad': 'Cerca città', 'Ninguna ciudad coincide': 'Nessuna città trovata', 'Tipo de lluvia': 'Tipo di pioggia', 'Cristal': 'Vetro', 'Llovizna': 'Pioviggine', 'Ventanilla': 'Finestrino', 'Chaparrón': 'Acquazzone', 'Refugio': 'Rifugio', 'Tormenta': 'Temporale',
  'Esta página no existe.': 'Questa pagina non esiste.', 'Volver a RUMB0': 'Torna a RUMB0'
},
pt: {
  'Globo con tu ruta de vuelo': 'Globo com a sua rota de voo', 'Vista desde la ventanilla del avión': 'Vista da janela do avião', 'El proyecto': 'O projeto',
  'Sales de': 'Partida', 'Concentración': 'Concentração', 'Llegas a': 'Chegada', 'Tarea': 'Tarefa', 'Cuaderno': 'Diário', 'Comprar café': 'Pagar um café', 'Preparar despegue': 'Preparar decolagem', 'Minutos de concentración': 'Minutos de concentração', 'Opcional': 'Opcional',
  'Invítame a un café': 'Me pague um café', 'Si te gusta': 'Se você gosta do', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': ', pode fazer uma doação voluntária. O pagamento é feito no Buy Me a Coffee, que abre em outra aba.', 'Ir a Buy Me a Coffee': 'Ir para o Buy Me a Coffee',
  'Salida': 'Partida', 'Volver al plan': 'Voltar ao plano', 'Vuelo en curso': 'Voo em andamento', 'Altitud': 'Altitude', 'Velocidad': 'Velocidade', 'Faltan': 'Faltam', 'Volumen de cada sonido': 'Volume de cada som',
  'Pausar': 'Pausar', 'Reanudar': 'Retomar', 'Datos del vuelo': 'Dados do voo', 'Centrar en el avión': 'Centralizar no avião', 'Ver globo entero': 'Ver o globo inteiro', 'Ver por la ventanilla': 'Olhar pela janela', 'Volver al globo': 'Voltar ao globo', 'Sonido': 'Som', 'Pantalla completa': 'Tela cheia', 'Abandonar': 'Abandonar', 'Pulsa otra vez para abandonar': 'Pressione de novo para abandonar',
  'minutos de concentración': 'minutos de concentração', 'minuto de concentración': 'minuto de concentração', 'Preparar otro vuelo': 'Preparar outro voo', 'Descansar 5 minutos': 'Descansar 5 minutos', 'Cuaderno de vuelo': 'Diário de voo', 'Cerrar': 'Fechar',
  '{x} minutos': '{x} minutos', '1 (prueba)': '1 (teste)', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': 'Em espera {x}', '{x} a {a}': '{x} – {n2}',
  'En espera, el tiempo está parado': 'Em espera, o tempo está parado', 'Despegando de {de}': 'Decolando {de}', 'Subiendo': 'Subindo', 'Aterrizando en {en}': 'Pousando {en}', 'Bajando hacia {a}': 'Descendo para {n2}', 'En crucero hacia {a}': 'Em cruzeiro para {n2}',
  'Has llegado a {a}': 'Você chegou {a}', '{x} km desde {de}.': '{x} km desde {n1}.', 'Escala en {en}': 'Escala {en}', 'Levántate, estira y vuelve cuando suene el aviso.': 'Levante-se, alongue-se e volte quando ouvir o aviso.', 'de descanso': 'de descanso', '{x} de escala': '{x} de escala', 'La escala ha terminado': 'A escala terminou', 'Fin de la escala': 'Fim da escala',
  'Motores': 'Motores', 'Cabina': 'Cabine', 'Viento': 'Vento', 'Lluvia': 'Chuva', 'Avisos': 'Avisos',
  '{n} vuelo, {m} min y {x} km': '{n} voo, {m} min e {x} km', '{n} vuelos, {m} min y {x} km': '{n} voos, {m} min e {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'Ainda não há voos. As rotas concluídas ficarão aqui e desenhadas no globo.', 'Borrar': 'Apagar', 'Borrar {x}': 'Apagar {x}',
  'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'O seu navegador não é compatível com WebGL 2, necessário para desenhar o globo.',
  'Tarjeta de embarque': 'Cartão de embarque', 'Vuelo {x}': 'Voo {x}', 'Sale': 'Partida', 'Llega': 'Chegada', 'Distancia': 'Distância', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Rasgar o cartão: deslize pela linha perfurada, para baixo ou para cima, ou pressione Enter',
  'Preparar el despegue': 'Preparar a decolagem', 'Sensores': 'Sensores', 'Tren': 'Trem', 'Retirar la cinta: {x}': 'Retirar a fita: {x}', 'Retira las tres cintas': 'Retire as três fitas', 'Quedan dos cintas': 'Faltam duas fitas', 'Queda una cinta': 'Falta uma fita', 'Avión listo': 'Avião pronto', 'Saltar': 'Pular',
  'Palanca de potencia': 'Manete de potência', 'Ralentí': 'Lenta', 'Rodaje': 'Táxi', 'Subida': 'Subida', 'Despegue': 'Decolagem', 'Sube de muesca en muesca': 'Suba de ponto em ponto', 'Cada posición encaja con un clic': 'Cada posição encaixa com um clique', 'Motor {x}': 'Motor {x}', 'Potencia de despegue': 'Potência de decolagem', 'Soltando frenos': 'Soltando os freios', 'Empuja las palancas': 'Empurre as manetes', 'El tiempo empieza al despegar': 'O tempo começa na decolagem',
  'Persiana': 'Persiana', 'Persiana subida': 'Aberta', 'Persiana bajada': 'Fechada', 'Bajada al {x}': '{x} fechada',
  'Buscar ciudad': 'Buscar cidade', 'Ninguna ciudad coincide': 'Nenhuma cidade encontrada', 'Tipo de lluvia': 'Tipo de chuva', 'Cristal': 'Vidro', 'Llovizna': 'Garoa', 'Ventanilla': 'Janela', 'Chaparrón': 'Pancada', 'Refugio': 'Abrigo', 'Tormenta': 'Tempestade',
  'Esta página no existe.': 'Esta página não existe.', 'Volver a RUMB0': 'Voltar ao RUMB0'
},
zh: {
  'Globo con tu ruta de vuelo': '显示飞行航线的地球', 'Vista desde la ventanilla del avión': '飞机舷窗外的景色', 'El proyecto': '关于项目', 'Sales de': '出发地', 'Concentración': '专注', 'Llegas a': '目的地', 'Tarea': '任务', 'Cuaderno': '飞行日志', 'Comprar café': '请喝咖啡', 'Preparar despegue': '准备起飞', 'Minutos de concentración': '专注分钟数', 'Opcional': '可选', 'Invítame a un café': '请我喝杯咖啡', 'Si te gusta': '如果你喜欢', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': '，可以自愿捐赠。付款通过 Buy Me a Coffee 完成，将在新标签页中打开。', 'Ir a Buy Me a Coffee': '前往 Buy Me a Coffee', 'Salida': '出发', 'Volver al plan': '返回计划', 'Vuelo en curso': '飞行中', 'Altitud': '高度', 'Velocidad': '速度', 'Faltan': '剩余', 'Volumen de cada sonido': '各声音的音量', 'Pausar': '暂停', 'Reanudar': '继续', 'Datos del vuelo': '飞行数据', 'Centrar en el avión': '以飞机为中心', 'Ver globo entero': '查看整个地球', 'Ver por la ventanilla': '看向舷窗外', 'Volver al globo': '返回地球', 'Sonido': '声音', 'Pantalla completa': '全屏', 'Abandonar': '放弃飞行', 'Pulsa otra vez para abandonar': '再按一次即可放弃', 'minutos de concentración': '分钟专注', 'minuto de concentración': '分钟专注', 'Preparar otro vuelo': '准备下一次飞行', 'Descansar 5 minutos': '休息 5 分钟', 'Cuaderno de vuelo': '飞行日志', 'Cerrar': '关闭', '{x} minutos': '{x} 分钟', '{x} min': '{x} 分钟', '1 (prueba)': '1（测试）', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': '等待中 {x}', '{x} a {a}': '{x} – {n2}', 'En espera, el tiempo está parado': '等待中，计时已暂停', 'Despegando de {de}': '正从{n1}起飞', 'Subiendo': '爬升中', 'Aterrizando en {en}': '正在降落{n2}', 'Bajando hacia {a}': '正在下降，前往{n2}', 'En crucero hacia {a}': '巡航中，前往{n2}', 'Has llegado a {a}': '已抵达{n2}', '{x} km desde {de}.': '距{n1} {x} 公里。', 'Escala en {en}': '在{n2}中转', 'Levántate, estira y vuelve cuando suene el aviso.': '站起来伸展一下，听到提示音再回来。', 'de descanso': '休息', '{x} de escala': '中转 {x}', 'La escala ha terminado': '中转结束', 'Fin de la escala': '中转结束', 'Motores': '引擎', 'Cabina': '客舱', 'Viento': '风声', 'Lluvia': '雨声', 'Avisos': '提示音', '{n} vuelo, {m} min y {x} km': '{n} 次飞行，{m} 分钟，{x} 公里', '{n} vuelos, {m} min y {x} km': '{n} 次飞行，{m} 分钟，{x} 公里', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': '还没有飞行记录。完成的航线会显示在这里和地球上。', 'Borrar': '删除', 'Borrar {x}': '删除 {x}', 'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': '你的浏览器不支持绘制地球所需的 WebGL 2。', 'Tarjeta de embarque': '登机牌', 'Vuelo {x}': '航班 {x}', 'Sale': '起飞', 'Llega': '到达', 'Distancia': '距离', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': '撕开登机牌：沿虚线向下或向上滑动，或按回车键', 'Preparar el despegue': '准备起飞', 'Sensores': '传感器', 'Tren': '起落架', 'Retirar la cinta: {x}': '取下飘带：{x}', 'Retira las tres cintas': '取下三条飘带', 'Quedan dos cintas': '还剩两条飘带', 'Queda una cinta': '还剩一条飘带', 'Avión listo': '飞机准备就绪', 'Saltar': '跳过', 'Palanca de potencia': '推力杆', 'Ralentí': '慢车', 'Rodaje': '滑行', 'Subida': '爬升', 'Despegue': '起飞', 'Sube de muesca en muesca': '逐格向上推', 'Cada posición encaja con un clic': '每个档位都会咔嗒一声卡住', 'Motor {x}': '引擎 {x}', 'Potencia de despegue': '起飞推力', 'Soltando frenos': '松开刹车', 'Empuja las palancas': '向前推动推力杆', 'El tiempo empieza al despegar': '起飞后开始计时', 'Persiana': '遮光板', 'Persiana subida': '已打开', 'Persiana bajada': '已关闭', 'Bajada al {x}': '已关闭 {x}', 'Buscar ciudad': '搜索城市', 'Ninguna ciudad coincide': '没有匹配的城市', 'Tipo de lluvia': '雨的类型', 'Cristal': '玻璃', 'Llovizna': '细雨', 'Ventanilla': '舷窗', 'Chaparrón': '阵雨', 'Refugio': '屋檐', 'Tormenta': '雷雨', 'Esta página no existe.': '此页面不存在。', 'Volver a RUMB0': '返回 RUMB0'
},
ja: {
  'Globo con tu ruta de vuelo': '飛行ルートを示す地球', 'Vista desde la ventanilla del avión': '飛行機の窓からの景色', 'El proyecto': 'プロジェクトについて', 'Sales de': '出発地', 'Concentración': '集中', 'Llegas a': '目的地', 'Tarea': 'タスク', 'Cuaderno': 'フライト記録', 'Comprar café': 'コーヒーをおごる', 'Preparar despegue': '離陸の準備', 'Minutos de concentración': '集中する分数', 'Opcional': '任意', 'Invítame a un café': 'コーヒーをごちそうしてください', 'Si te gusta': 'もし', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': 'を気に入っていただけたら、任意で寄付できます。お支払いは新しいタブで開く Buy Me a Coffee で行います。', 'Ir a Buy Me a Coffee': 'Buy Me a Coffee へ', 'Salida': '出発', 'Volver al plan': '計画に戻る', 'Vuelo en curso': '飛行中', 'Altitud': '高度', 'Velocidad': '速度', 'Faltan': '残り', 'Volumen de cada sonido': '各サウンドの音量', 'Pausar': '一時停止', 'Reanudar': '再開', 'Datos del vuelo': 'フライト情報', 'Centrar en el avión': '飛行機を中央に表示', 'Ver globo entero': '地球全体を表示', 'Ver por la ventanilla': '窓の外を見る', 'Volver al globo': '地球に戻る', 'Sonido': 'サウンド', 'Pantalla completa': '全画面表示', 'Abandonar': '中止する', 'Pulsa otra vez para abandonar': 'もう一度押すと中止します', 'minutos de concentración': '分間の集中', 'minuto de concentración': '分間の集中', 'Preparar otro vuelo': '次のフライトを準備', 'Descansar 5 minutos': '5分間休憩', 'Cuaderno de vuelo': 'フライト記録', 'Cerrar': '閉じる', '{x} minutos': '{x}分', '{x} min': '{x}分', '1 (prueba)': '1（テスト）', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': '待機中 {x}', '{x} a {a}': '{x} – {n2}', 'En espera, el tiempo está parado': '待機中です。時間は止まっています', 'Despegando de {de}': '{n1}を離陸中', 'Subiendo': '上昇中', 'Aterrizando en {en}': '{n2}に着陸中', 'Bajando hacia {a}': '{n2}へ降下中', 'En crucero hacia {a}': '{n2}へ巡航中', 'Has llegado a {a}': '{n2}に到着しました', '{x} km desde {de}.': '{n1}から{x} km。', 'Escala en {en}': '{n2}で乗り継ぎ', 'Levántate, estira y vuelve cuando suene el aviso.': '立ち上がって体を伸ばし、お知らせ音が鳴ったら戻ってきてください。', 'de descanso': '休憩', '{x} de escala': '乗り継ぎ {x}', 'La escala ha terminado': '乗り継ぎが終わりました', 'Fin de la escala': '乗り継ぎ終了', 'Motores': 'エンジン', 'Cabina': '客室', 'Viento': '風', 'Lluvia': '雨', 'Avisos': 'お知らせ音', '{n} vuelo, {m} min y {x} km': '{n}回のフライト、{m}分、{x} km', '{n} vuelos, {m} min y {x} km': '{n}回のフライト、{m}分、{x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': 'まだフライトがありません。完了したルートはここと地球に表示されます。', 'Borrar': '削除', 'Borrar {x}': '{x}を削除', 'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'お使いのブラウザは、地球の描画に必要な WebGL 2 に対応していません。', 'Tarjeta de embarque': '搭乗券', 'Vuelo {x}': 'フライト {x}', 'Sale': '出発', 'Llega': '到着', 'Distancia': '距離', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': '搭乗券を切り取る：ミシン目に沿って下または上にスワイプするか、Enter キーを押します', 'Preparar el despegue': '離陸の準備', 'Sensores': 'センサー', 'Tren': '車輪', 'Retirar la cinta: {x}': 'リボンを外す：{x}', 'Retira las tres cintas': 'リボンを3本外す', 'Quedan dos cintas': 'リボンは残り2本', 'Queda una cinta': 'リボンは残り1本', 'Avión listo': '準備完了', 'Saltar': 'スキップ', 'Palanca de potencia': 'スラストレバー', 'Ralentí': 'アイドル', 'Rodaje': '地上走行', 'Subida': '上昇', 'Despegue': '離陸', 'Sube de muesca en muesca': '一段ずつ上げてください', 'Cada posición encaja con un clic': '各位置でカチッと止まります', 'Motor {x}': 'エンジン{x}', 'Potencia de despegue': '離陸推力', 'Soltando frenos': 'ブレーキを解除中', 'Empuja las palancas': 'レバーを押し上げてください', 'El tiempo empieza al despegar': '離陸と同時に計測が始まります', 'Persiana': 'シェード', 'Persiana subida': '開いています', 'Persiana bajada': '閉じています', 'Bajada al {x}': '{x}閉じています', 'Buscar ciudad': '都市を検索', 'Ninguna ciudad coincide': '一致する都市がありません', 'Tipo de lluvia': '雨の種類', 'Cristal': 'ガラス', 'Llovizna': '霧雨', 'Ventanilla': '窓', 'Chaparrón': 'にわか雨', 'Refugio': '軒下', 'Tormenta': '雷雨', 'Esta página no existe.': 'このページは存在しません。', 'Volver a RUMB0': 'RUMB0 に戻る'
},
ko: {
  'Globo con tu ruta de vuelo': '비행 경로가 표시된 지구본', 'Vista desde la ventanilla del avión': '비행기 창밖 풍경', 'El proyecto': '프로젝트 소개', 'Sales de': '출발지', 'Concentración': '집중', 'Llegas a': '도착지', 'Tarea': '할 일', 'Cuaderno': '비행 일지', 'Comprar café': '커피 사 주기', 'Preparar despegue': '이륙 준비', 'Minutos de concentración': '집중할 시간(분)', 'Opcional': '선택 사항', 'Invítame a un café': '커피 한 잔 사 주세요', 'Si te gusta': '마음에 드셨다면', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': '에 자유롭게 후원할 수 있어요. 결제는 새 탭에서 열리는 Buy Me a Coffee에서 이루어져요.', 'Ir a Buy Me a Coffee': 'Buy Me a Coffee로 이동', 'Salida': '출발', 'Volver al plan': '계획으로 돌아가기', 'Vuelo en curso': '비행 중', 'Altitud': '고도', 'Velocidad': '속도', 'Faltan': '남은 거리', 'Volumen de cada sonido': '소리별 음량', 'Pausar': '일시정지', 'Reanudar': '계속하기', 'Datos del vuelo': '비행 정보', 'Centrar en el avión': '비행기를 가운데로', 'Ver globo entero': '지구본 전체 보기', 'Ver por la ventanilla': '창밖 보기', 'Volver al globo': '지구본으로 돌아가기', 'Sonido': '소리', 'Pantalla completa': '전체 화면', 'Abandonar': '그만두기', 'Pulsa otra vez para abandonar': '한 번 더 누르면 그만둬요', 'minutos de concentración': '분 동안 집중', 'minuto de concentración': '분 동안 집중', 'Preparar otro vuelo': '다음 비행 준비', 'Descansar 5 minutos': '5분 쉬기', 'Cuaderno de vuelo': '비행 일지', 'Cerrar': '닫기', '{x} minutos': '{x}분', '{x} min': '{x}분', '1 (prueba)': '1 (테스트)', '{de} a {a}': '{n1} – {n2}', 'En espera {x}': '대기 중 {x}', '{x} a {a}': '{x} – {n2}', 'En espera, el tiempo está parado': '대기 중이에요. 시간이 멈춰 있어요', 'Despegando de {de}': '{n1}에서 이륙 중', 'Subiendo': '상승 중', 'Aterrizando en {en}': '{n2}에 착륙 중', 'Bajando hacia {a}': '하강 중, 도착지 {n2}', 'En crucero hacia {a}': '순항 중, 도착지 {n2}', 'Has llegado a {a}': '{n2}에 도착했어요', '{x} km desde {de}.': '{n1}에서 {x} km.', 'Escala en {en}': '{n2}에서 경유', 'Levántate, estira y vuelve cuando suene el aviso.': '일어나서 몸을 풀고 알림음이 울리면 돌아오세요.', 'de descanso': '휴식', '{x} de escala': '경유 {x}', 'La escala ha terminado': '경유가 끝났어요', 'Fin de la escala': '경유 종료', 'Motores': '엔진', 'Cabina': '객실', 'Viento': '바람', 'Lluvia': '비', 'Avisos': '알림음', '{n} vuelo, {m} min y {x} km': '비행 {n}회, {m}분, {x} km', '{n} vuelos, {m} min y {x} km': '비행 {n}회, {m}분, {x} km', 'Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.': '아직 비행 기록이 없어요. 완료한 경로가 여기와 지구본에 표시돼요.', 'Borrar': '삭제', 'Borrar {x}': '{x} 삭제', 'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': '사용 중인 브라우저가 지구본을 그리는 데 필요한 WebGL 2를 지원하지 않아요.', 'Tarjeta de embarque': '탑승권', 'Vuelo {x}': '비행 {x}', 'Sale': '출발', 'Llega': '도착', 'Distancia': '거리', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': '탑승권 뜯기: 절취선을 따라 아래나 위로 밀거나 Enter 키를 누르세요', 'Preparar el despegue': '이륙 준비', 'Sensores': '센서', 'Tren': '바퀴', 'Retirar la cinta: {x}': '리본 떼기: {x}', 'Retira las tres cintas': '리본 세 개를 떼어 주세요', 'Quedan dos cintas': '리본이 두 개 남았어요', 'Queda una cinta': '리본이 한 개 남았어요', 'Avión listo': '비행기 준비 완료', 'Saltar': '건너뛰기', 'Palanca de potencia': '추력 레버', 'Ralentí': '공회전', 'Rodaje': '지상 이동', 'Subida': '상승', 'Despegue': '이륙', 'Sube de muesca en muesca': '한 칸씩 올려 주세요', 'Cada posición encaja con un clic': '칸마다 딸깍하고 걸려요', 'Motor {x}': '엔진 {x}', 'Potencia de despegue': '이륙 추력', 'Soltando frenos': '브레이크 해제 중', 'Empuja las palancas': '레버를 밀어 올려 주세요', 'El tiempo empieza al despegar': '이륙하면 시간이 시작돼요', 'Persiana': '창 가리개', 'Persiana subida': '열림', 'Persiana bajada': '닫힘', 'Bajada al {x}': '{x} 닫힘', 'Buscar ciudad': '도시 검색', 'Ninguna ciudad coincide': '일치하는 도시가 없어요', 'Tipo de lluvia': '비 종류', 'Cristal': '유리창', 'Llovizna': '이슬비', 'Ventanilla': '기내 창', 'Chaparrón': '소나기', 'Refugio': '처마 밑', 'Tormenta': '뇌우', 'Esta página no existe.': '없는 페이지예요.', 'Volver a RUMB0': 'RUMB0로 돌아가기'
},
'pt-PT': {
  'Globo con tu ruta de vuelo': 'Globo com a sua rota de voo', 'Preparar despegue': 'Preparar descolagem', 'Preparar el despegue': 'Preparar a descolagem', 'Invítame a un café': 'Ofereça-me um café', 'Si te gusta': 'Se gosta do', ', puedes hacer una donación voluntaria. Se paga en Buy Me a Coffee, que se abre en otra pestaña.': ', pode fazer um donativo. O pagamento é feito no Buy Me a Coffee, que abre noutro separador.',
  'Vuelo en curso': 'Voo em curso', 'Centrar en el avión': 'Centrar no avião', 'Pantalla completa': 'Ecrã inteiro', 'Pulsa otra vez para abandonar': 'Prima de novo para abandonar', 'Despegando de {de}': 'A descolar {de}', 'Subiendo': 'A subir', 'Aterrizando en {en}': 'A aterrar {en}', 'Bajando hacia {a}': 'A descer para {n2}', 'Has llegado a {a}': 'Chegou {a}',
  'Levántate, estira y vuelve cuando suene el aviso.': 'Levante-se, estique-se e volte quando ouvir o aviso.', 'Tu navegador no permite WebGL 2, necesario para dibujar el globo.': 'O seu navegador não suporta WebGL 2, necessário para desenhar o globo.', 'Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro': 'Rasgar o cartão: deslize pela linha perfurada, para baixo ou para cima, ou prima Enter',
  'Retira las tres cintas': 'Retire as três fitas', 'Saltar': 'Saltar', 'Ralentí': 'Ralenti', 'Rodaje': 'Rolagem', 'Despegue': 'Descolagem', 'Sube de muesca en muesca': 'Suba de ponto em ponto', 'Potencia de despegue': 'Potência de descolagem', 'Soltando frenos': 'A soltar os travões', 'Empuja las palancas': 'Empurre as manetes', 'El tiempo empieza al despegar': 'O tempo começa na descolagem', 'Buscar ciudad': 'Procurar cidade', 'Llovizna': 'Chuvisco', 'Chaparrón': 'Aguaceiro', '{n} vuelo, {m} min y {x} km': '{n} voo, {m} min e {x} km'
}};

/* Ciudades cuyo nombre cambia respecto al español: código, inglés, francés, alemán, italiano y portugués. Vacío, igual que en español */
const CIUDAD = `AGP,Malaga,Malaga,Malaga,Malaga,
SVQ,Seville,Séville,,Siviglia,Sevilha
VLC,,Valence,,,Valência
PMI,,Palma,,Palma di Maiorca,Palma de Maiorca
TFN,,Ténériffe,Teneriffa,,
GRX,,Grenade,,,
ZAZ,,Saragosse,Saragossa,Saragozza,Saragoça
OVD,,Asturies,Asturien,Asturie,Astúrias
MAH,,Minorque,Menorca,Minorca,
LEI,Almeria,,Almeria,Almeria,Almeria
LIS,Lisbon,Lisbonne,Lissabon,Lisbona,
OPO,Porto,Porto,Porto,Porto,Porto
CDG,Paris,Paris,Paris,Parigi,Paris
BOD,Bordeaux,Bordeaux,Bordeaux,Bordeaux,Bordéus
TLS,,,,Tolosa,
MRS,Marseille,Marseille,Marseille,Marsiglia,Marselha
NCE,Nice,Nice,Nizza,Nizza,Nice
LYS,,,,Lione,
LHR,London,Londres,London,Londra,
MAN,Manchester,Manchester,Manchester,Manchester,Manchester
EDI,Edinburgh,Édimbourg,Edinburgh,Edimburgo,
DUB,Dublin,Dublin,Dublin,Dublino,Dublin
BRU,Brussels,Bruxelles,Brüssel,Bruxelles,Bruxelas
AMS,Amsterdam,Amsterdam,Amsterdam,Amsterdam,Amsterdã
FRA,Frankfurt,Francfort,Frankfurt,Francoforte,Frankfurt
MUC,Munich,Munich,München,Monaco di Baviera,Munique
BER,Berlin,Berlin,Berlin,Berlino,Berlim
HAM,Hamburg,Hambourg,Hamburg,Amburgo,
ZRH,Zurich,Zurich,Zürich,Zurigo,Zurique
GVA,Geneva,Genève,Genf,Ginevra,Genebra
VIE,Vienna,Vienne,Wien,Vienna,
PRG,Prague,Prague,Prag,,
MXP,Milan,Milan,Mailand,Milano,Milão
VCE,Venice,Venise,Venedig,Venezia,Veneza
FCO,Rome,Rome,Rom,,
NAP,Naples,Naples,Neapel,Napoli,
PMO,,Palerme,,,
CPH,Copenhagen,,Kopenhagen,Copenaghen,
TOS,,,,,
ARN,Stockholm,Stockholm,Stockholm,Stoccolma,
HEL,,,,,Helsinque
KEF,Reykjavik,Reykjavik,Reykjavík,Reykjavík,Reykjavik
WAW,Warsaw,Varsovie,Warschau,Varsavia,Varsóvia
KRK,Krakow,Cracovie,Krakau,,Cracóvia
BUD,,,,,Budapeste
OTP,Bucharest,Bucarest,Bukarest,Bucarest,Bucareste
SOF,Sofia,Sofia,Sofia,Sofia,Sófia
BEG,Belgrade,Belgrade,Belgrad,,
ATH,Athens,Athènes,Athen,Atene,
HER,Heraklion,Héraklion,Heraklion,Heraklion,Heraclião
IST,Istanbul,Istanbul,Istanbul,Istanbul,Istambul
MLA,,Malte,,,
RAK,Marrakesh,,Marrakesch,,
TNG,Tangier,Tanger,Tanger,Tangeri,Tânger
ALG,Algiers,Alger,Algier,Algeri,
TUN,Tunis,Tunis,Tunis,Tunisi,Túnis
CAI,Cairo,Le Caire,Kairo,Il Cairo,Cairo
DSS,,,,,Dacar
ACC,Accra,Accra,Accra,Accra,
ADD,Addis Ababa,Addis-Abeba,Addis Abeba,Addis Abeba,Adis Abeba
NBO,,,,,Nairóbi
JNB,Johannesburg,Johannesburg,Johannesburg,Johannesburg,Joanesburgo
CPT,Cape Town,Le Cap,Kapstadt,Città del Capo,Cidade do Cabo
AMM,Amman,Amman,Amman,Amman,Amã
DXB,Dubai,Dubaï,Dubai,Dubai,Dubai
RUH,Riyadh,,,,
TBS,Tbilisi,Tbilissi,Tiflis,Tbilisi,Tbilisi
BOM,Mumbai,,Mumbai,Mumbai,Mumbai
KTM,Kathmandu,Katmandou,Kathmandu,Kathmandu,Katmandu
BKK,,,,,Bangcoc
HAN,Hanoi,Hanoï,Hanoi,Hanoi,
SGN,Ho Chi Minh City,Hô Chi Minh-Ville,Ho-Chi-Minh-Stadt,,
SIN,Singapore,Singapour,,Singapore,Singapura
CGK,Jakarta,Jakarta,Jakarta,Giacarta,Jacarta
MNL,,Manille,,,
TPE,Taipei,Taipei,Taipeh,Taipei,Taipé
PVG,Shanghai,Shanghai,Shanghai,Shanghai,Xangai
PEK,Beijing,,Peking,Pechino,Pequim
ICN,Seoul,Séoul,Seoul,Seul,Seul
HND,Tokyo,Tokyo,Tokio,Tokyo,Tóquio
KIX,,,,,
SYD,Sydney,Sydney,Sydney,Sydney,Sydney
LAX,Los Angeles,Los Angeles,Los Angeles,Los Angeles,Los Angeles
YUL,,Montréal,,,
JFK,New York,New York,New York,New York,Nova York
MSY,New Orleans,La Nouvelle-Orléans,New Orleans,New Orleans,Nova Orleans
MEX,Mexico City,Mexico,Mexiko-Stadt,Città del Messico,Cidade do México
CUN,Cancun,,,,
HAV,Havana,La Havane,Havanna,L’Avana,Havana
SDQ,,Saint-Domingue,,,
SJO,San José,,,,
PTY,Panama City,Panama,Panama-Stadt,Panama,Cidade do Panamá
GUA,Guatemala City,,Guatemala-Stadt,Città del Guatemala,Cidade da Guatemala
CTG,Cartagena,Carthagène,Cartagena,Cartagena,Cartagena
BOG,,,,,
SCL,Santiago,,,,Santiago do Chile
SCQ,,Saint-Jacques-de-Compostelle,,,
ASU,Asuncion,,,,Assunção
CCP,Concepcion,,,,
COR,Córdoba (Argentina),Córdoba (Argentine),Córdoba (Argentinien),,
GIG,Rio de Janeiro,Rio de Janeiro,Rio de Janeiro,Rio de Janeiro,Rio de Janeiro
BSB,,,Brasília,,Brasília
MAO,Manaus,,Manaus,Manaus,Manaus
MVD,,,,,Montevidéu`;
/* y las tres con escritura propia: código, chino, japonés y coreano */
const CIUDAD_CJK = `MAD,马德里,マドリード,마드리드
BCN,巴塞罗那,バルセロナ,바르셀로나
AGP,马拉加,マラガ,말라가
SVQ,塞维利亚,セビリア,세비야
VLC,瓦伦西亚,バレンシア,발렌시아
BIO,毕尔巴鄂,ビルバオ,빌바오
SCQ,圣地亚哥－德孔波斯特拉,サンティアゴ・デ・コンポステーラ,산티아고데콤포스텔라
PMI,帕尔马,パルマ・デ・マヨルカ,팔마
LPA,拉斯帕尔马斯,ラス・パルマス,라스팔마스
TFN,特内里费,テネリフェ,테네리페
ALC,阿利坎特,アリカンテ,알리칸테
GRX,格拉纳达,グラナダ,그라나다
ZAZ,萨拉戈萨,サラゴサ,사라고사
OVD,阿斯图里亚斯,アストゥリアス,아스투리아스
VLL,巴利亚多利德,バリャドリード,바야돌리드
IBZ,伊维萨,イビサ,이비사
MAH,梅诺卡,メノルカ,메노르카
BJZ,巴达霍斯,バダホス,바다호스
LEI,阿尔梅里亚,アルメリア,알메리아
SDR,桑坦德,サンタンデール,산탄데르
JCU,休达,セウタ,세우타
MLN,梅利利亚,メリリャ,멜리야
LIS,里斯本,リスボン,리스본
OPO,波尔图,ポルト,포르투
FAO,法鲁,ファーロ,파루
FNC,丰沙尔,フンシャル,푼샬
PDL,蓬塔德尔加达,ポンタ・デルガダ,폰타델가다
CDG,巴黎,パリ,파리
BOD,波尔多,ボルドー,보르도
TLS,图卢兹,トゥールーズ,툴루즈
MRS,马赛,マルセイユ,마르세유
NCE,尼斯,ニース,니스
LYS,里昂,リヨン,리옹
NTE,南特,ナント,낭트
LHR,伦敦,ロンドン,런던
MAN,曼彻斯特,マンチェスター,맨체스터
EDI,爱丁堡,エディンバラ,에든버러
DUB,都柏林,ダブリン,더블린
BRU,布鲁塞尔,ブリュッセル,브뤼셀
AMS,阿姆斯特丹,アムステルダム,암스테르담
FRA,法兰克福,フランクフルト,프랑크푸르트
MUC,慕尼黑,ミュンヘン,뮌헨
BER,柏林,ベルリン,베를린
HAM,汉堡,ハンブルク,함부르크
ZRH,苏黎世,チューリッヒ,취리히
GVA,日内瓦,ジュネーブ,제네바
VIE,维也纳,ウィーン,빈
PRG,布拉格,プラハ,프라하
MXP,米兰,ミラノ,밀라노
VCE,威尼斯,ベネチア,베네치아
FCO,罗马,ローマ,로마
NAP,那不勒斯,ナポリ,나폴리
PMO,巴勒莫,パレルモ,팔레르모
CAG,卡利亚里,カリアリ,칼리아리
CPH,哥本哈根,コペンハーゲン,코펜하겐
OSL,奥斯陆,オスロ,오슬로
BGO,卑尔根,ベルゲン,베르겐
TOS,特罗姆瑟,トロムソ,트롬쇠
ARN,斯德哥尔摩,ストックホルム,스톡홀름
HEL,赫尔辛基,ヘルシンキ,헬싱키
KEF,雷克雅未克,レイキャビク,레이캬비크
RIX,里加,リガ,리가
WAW,华沙,ワルシャワ,바르샤바
KRK,克拉科夫,クラクフ,크라쿠프
BUD,布达佩斯,ブダペスト,부다페스트
OTP,布加勒斯特,ブカレスト,부쿠레슈티
SOF,索非亚,ソフィア,소피아
BEG,贝尔格莱德,ベオグラード,베오그라드
DBV,杜布罗夫尼克,ドゥブロヴニク,두브로브니크
ATH,雅典,アテネ,아테네
HER,伊拉克利翁,イラクリオン,이라클리오
IST,伊斯坦布尔,イスタンブール,이스탄불
MLA,马耳他,マルタ,몰타
CMN,卡萨布兰卡,カサブランカ,카사블랑카
RAK,马拉喀什,マラケシュ,마라케시
TNG,丹吉尔,タンジェ,탕헤르
ALG,阿尔及尔,アルジェ,알제
TUN,突尼斯,チュニス,튀니스
CAI,开罗,カイロ,카이로
DSS,达喀尔,ダカール,다카르
LOS,拉各斯,ラゴス,라고스
ACC,阿克拉,アクラ,아크라
ADD,亚的斯亚贝巴,アディスアベバ,아디스아바바
NBO,内罗毕,ナイロビ,나이로비
JNB,约翰内斯堡,ヨハネスブルグ,요하네스버그
CPT,开普敦,ケープタウン,케이프타운
TLV,特拉维夫,テルアビブ,텔아비브
AMM,安曼,アンマン,암만
DXB,迪拜,ドバイ,두바이
DOH,多哈,ドーハ,도하
RUH,利雅得,リヤド,리야드
TBS,第比利斯,トビリシ,트빌리시
DEL,德里,デリー,델리
BOM,孟买,ムンバイ,뭄바이
BLR,班加罗尔,バンガロール,벵갈루루
CMB,科伦坡,コロンボ,콜롬보
KTM,加德满都,カトマンズ,카트만두
BKK,曼谷,バンコク,방콕
CNX,清迈,チェンマイ,치앙마이
HAN,河内,ハノイ,하노이
SGN,胡志明市,ホーチミン,호찌민
KUL,吉隆坡,クアラルンプール,쿠알라룸푸르
SIN,新加坡,シンガポール,싱가포르
DPS,登巴萨,デンパサール,덴파사르
CGK,雅加达,ジャカルタ,자카르타
MNL,马尼拉,マニラ,마닐라
HKG,香港,香港,홍콩
TPE,台北,台北,타이베이
PVG,上海,上海,상하이
PEK,北京,北京,베이징
ICN,首尔,ソウル,서울
HND,东京,東京,도쿄
KIX,大阪,大阪,오사카
FUK,福冈,福岡,후쿠오카
CTS,札幌,札幌,삿포로
SYD,悉尼,シドニー,시드니
MEL,墨尔本,メルボルン,멜버른
BNE,布里斯班,ブリスベン,브리즈번
PER,珀斯,パース,퍼스
AKL,奥克兰,オークランド,오클랜드
CHC,基督城,クライストチャーチ,크라이스트처치
HNL,檀香山,ホノルル,호놀룰루
ANC,安克雷奇,アンカレッジ,앵커리지
YVR,温哥华,バンクーバー,밴쿠버
SEA,西雅图,シアトル,시애틀
SFO,旧金山,サンフランシスコ,샌프란시스코
LAX,洛杉矶,ロサンゼルス,로스앤젤레스
LAS,拉斯维加斯,ラスベガス,라스베이거스
DEN,丹佛,デンバー,덴버
DFW,达拉斯,ダラス,댈러스
ORD,芝加哥,シカゴ,시카고
YYZ,多伦多,トロント,토론토
YUL,蒙特利尔,モントリオール,몬트리올
JFK,纽约,ニューヨーク,뉴욕
BOS,波士顿,ボストン,보스턴
IAD,华盛顿,ワシントン,워싱턴
ATL,亚特兰大,アトランタ,애틀랜타
MSY,新奥尔良,ニューオーリンズ,뉴올리언스
MIA,迈阿密,マイアミ,마이애미
MEX,墨西哥城,メキシコシティ,멕시코시티
GDL,瓜达拉哈拉,グアダラハラ,과달라하라
MTY,蒙特雷,モンテレイ,몬테레이
CUN,坎昆,カンクン,칸쿤
HAV,哈瓦那,ハバナ,아바나
SDQ,圣多明各,サントドミンゴ,산토도밍고
SJU,圣胡安,サンフアン,산후안
GUA,危地马拉城,グアテマラシティ,과테말라시티
SAL,圣萨尔瓦多,サンサルバドル,산살바도르
SJO,圣何塞,サンホセ,산호세
PTY,巴拿马城,パナマシティ,파나마시티
BOG,波哥大,ボゴタ,보고타
MDE,麦德林,メデジン,메데인
CTG,卡塔赫纳,カルタヘナ,카르타헤나
CLO,卡利,カリ,칼리
CCS,加拉加斯,カラカス,카라카스
UIO,基多,キト,키토
GYE,瓜亚基尔,グアヤキル,과야킬
LIM,利马,リマ,리마
CUZ,库斯科,クスコ,쿠스코
LPB,拉巴斯,ラパス,라파스
VVI,圣克鲁斯,サンタクルス,산타크루스
ASU,亚松森,アスンシオン,아순시온
SCL,圣地亚哥（智利）,サンティアゴ（チリ）,산티아고(칠레)
CCP,康塞普西翁,コンセプシオン,콘셉시온
PUQ,蓬塔阿雷纳斯,プンタアレナス,푼타아레나스
EZE,布宜诺斯艾利斯,ブエノスアイレス,부에노스아이레스
COR,科尔多瓦（阿根廷）,コルドバ（アルゼンチン）,코르도바(아르헨티나)
MDZ,门多萨,メンドーサ,멘도사
BRC,巴里洛切,バリローチェ,바릴로체
USH,乌斯怀亚,ウシュアイア,우수아이아
MVD,蒙得维的亚,モンテビデオ,몬테비데오
GRU,圣保罗,サンパウロ,상파울루
GIG,里约热内卢,リオデジャネイロ,리우데자네이루
BSB,巴西利亚,ブラジリア,브라질리아
SSA,萨尔瓦多（巴西）,サルバドール,사우바도르
REC,累西腓,レシフェ,헤시피
MAO,马瑙斯,マナウス,마나우스`;
/* cómo se escriben en japonés mientras aún no se ha pasado a kanji */
const LECTURA = {HND: 'とうきょう', KIX: 'おおさか', FUK: 'ふくおか', CTS: 'さっぽろ', PEK: 'ぺきん', PVG: 'しゃんはい', HKG: 'ほんこん', TPE: 'たいぺい'};
/* lo que en Portugal se llama de otro modo que en Brasil */
const CIUDAD_PT = {AMS: 'Amesterdão', HEL: 'Helsínquia', CPH: 'Copenhaga', NBO: 'Nairobi', BKK: 'Banguecoque', JFK: 'Nova Iorque', MSY: 'Nova Orleães', KTM: 'Catmandu', RAK: 'Marraquexe', MVD: 'Montevideu', SGN: 'Ho Chi Minh', PTY: 'Cidade do Panamá'};
/* en portugués algunas ciudades llevan artículo */
const ARTICULO = {OPO: 'o', CAI: 'o', GIG: 'o', REC: 'o', FNC: 'o', CPT: 'a', MEX: 'a', PTY: 'a', GUA: 'a'};

/* «a», «de» y «en» delante de una ciudad: contracciones y artículos de cada idioma */
const vocal = n => /^[aeiouàâäéèêëîïôöùûüAEIOUÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/.test(n);
const PREP = {
  fr: (n, p) => p === 'de' ? n.startsWith('Le ') ? 'du ' + n.slice(3) : vocal(n) ? 'd’' + n : 'de ' + n : n.startsWith('Le ') ? 'au ' + n.slice(3) : 'à ' + n,
  it: (n, p) => {const f = p === 'de' ? 'da' : 'a', r = p === 'de' ? 'dal' : 'al'; return n.startsWith('Il ') ? r + ' ' + n.slice(3) : n.startsWith('L’') ? r + 'l’' + n.slice(2) : (f === 'a' && /^[aA]/.test(n) ? 'ad' : f) + ' ' + n},
  pt: (n, p, id) => ({de: {o: 'do', a: 'da'}, a: {o: 'ao', a: 'à'}, en: {o: 'no', a: 'na'}}[p][ARTICULO[id]] || {de: 'de', a: 'a', en: 'em'}[p]) + ' ' + n
};

const LENGUAS = ['es', 'en', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko'], PARIENTES = {ca: 'es', gl: 'es', eu: 'es', ast: 'es'}; // quien navega en otra lengua de España entiende antes el español que el inglés
let id = 'en', loc = 'en';
for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || 'en']) {
  const b = l.toLowerCase().split('-')[0], c = PARIENTES[b] || b;
  if (LENGUAS.includes(c)) {id = c; loc = c === 'zh' ? 'zh-CN' : c === b ? l : c; break}
}
try {new Intl.NumberFormat(loc)} catch {loc = id}
const luso = id === 'pt' && /^pt-(?!br)/i.test(loc), dic = {};
document.documentElement.lang = id === 'pt' ? luso ? 'pt-PT' : 'pt-BR' : id === 'zh' ? 'zh-Hans' : id;
Object.assign(dic, TEXTOS[id], luso && TEXTOS['pt-PT']);

const nombres = {}, ingles = {}, CJK = ['zh', 'ja', 'ko'].indexOf(id) + 1;
for (const l of CIUDAD.split('\n')) {const f = l.split(','), n = f[LENGUAS.indexOf(id)]; if (f[1]) ingles[f[0]] = f[1]; if (id !== 'es' && !CJK && n) nombres[f[0]] = n}
if (CJK) for (const l of CIUDAD_CJK.split('\n')) {const f = l.split(','); nombres[f[0]] = f[CJK]}
if (luso) Object.assign(nombres, CIUDAD_PT);
const ciudad = (cod, n) => nombres[cod] || n;
/* otros nombres por los que se puede buscar: el español, el inglés y, en japonés, la lectura */
const alias = (cod, n) => [n, ingles[cod], id === 'ja' && LECTURA[cod]].filter(Boolean).join('|');
/* Michroma e Inter no tienen escritura china, japonesa ni coreana: detrás va la del sistema (también en --sis, style.css) */
const LETRA = 'Inter,' + ['', '"PingFang SC","Microsoft YaHei","Noto Sans SC",', '"Hiragino Sans","Yu Gothic UI","Noto Sans JP",', '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",'][CJK] + 'system-ui,sans-serif';

/* v: valores de {x}. Con v.o y v.d, ciudades de origen y destino ({id, n}): {de}, {a} y {en} llevan ya su preposición donde el idioma la necesita; {n1} y {n2}, el nombre solo */
function t(s, v) {
  const r = dic[s] ?? s;
  if (!v) return r;
  const con = (c, p) => PREP[id] ? PREP[id](c.n, p, c.id) : c.n;
  return r.replace(/\{(\w+)\}/g, (_, k) => k === 'de' ? con(v.o, 'de') : k === 'a' || k === 'en' ? con(v.d, k) : k === 'n1' ? v.o.n : k === 'n2' ? v.d.n : v[k]);
}
const nf = new Intl.NumberFormat(loc), pf = new Intl.NumberFormat(loc, {style: 'percent'});

/* el HTML: cambia los textos y atributos que tengan traducción, según se van leyendo */
const ATR = ['title', 'aria-label', 'placeholder'];
function nodo(n) {
  if (n.nodeType === 3) {const k = n.data.replace(/\s+/g, ' ').trim(), r = k && dic[k]; if (r) n.data = (/^\s/.test(n.data) || id === 'de' && k[0] === ',' ? ' ' : '') + r + (/\s$/.test(n.data) ? ' ' : '')}
  else if (n.nodeType === 1) {
    if (/^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    for (const a of ATR) {const r = n.hasAttribute(a) && dic[n.getAttribute(a)]; if (r) n.setAttribute(a, r)}
    n.childNodes.forEach(nodo);
  }
}
const vistos = new WeakSet(), una = n => {if (!vistos.has(n)) {vistos.add(n); nodo(n)}};
const mira = new MutationObserver(l => {for (const m of l) m.addedNodes.forEach(una)});
if (id !== 'es') mira.observe(document, {childList: true, subtree: true});
function fin() {if (id === 'es') return; mira.disconnect(); nodo(document.documentElement)}

return {get id() {return id}, loc, t, fin, ciudad, alias, LETRA, num: x => nf.format(Math.round(x)), pct: x => pf.format(x)};
})();
