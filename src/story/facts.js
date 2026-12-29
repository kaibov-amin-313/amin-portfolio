// The detailed layer: full case pages and the one-page overview. Every fact comes from src/content.ts.
const SITE='https://amin-kaibov.vercel.app'
const CASE={
aua:{role:'Team Chilli Express. I built the sensor station and designed the architecture and algorithms',
 why:'One air-quality number for a whole city hides what happens on a single street. AUA joins its own sensor network with open weather data, says how sure it is of each estimate, and marks the blind zones where no station can see.',
 num:[['6 h','forecast horizon'],['37','features in the model'],['30 min','between retrains'],['1 + 6','real station, simulated stations']],
 how:['ESP8266 and MQ-135 gas station with temperature and humidity compensation','Readings fused with Open-Meteo background data','Gradient-boosted trees written from scratch, with Holt’s method as the fallback while data is short','Anomaly detection that tells fire, gas leak, traffic and inversion apart','Every HTTP reading signed with HMAC-SHA256'],
 lim:['One station is real. The other six run as generators and are labelled so.','MQ sensors measure gases, not fine dust, and are not reference grade.','No error metrics are shown until there is enough data.'],
 src:['Source code','https://github.com/kaibov-amin-313/-hilli-express'],q:1},
hub:{role:'Founder. I built the physics model and the website. Georgy Lakhonin took part in the presentation. Supervisor A. V. Berkman',
 why:'A research project with its own physics model: Starship-class flights from Almaty to 15 world cities, compared with a Boeing 777 on time, g-load, energy, emissions and cost.',
 num:[['35 min','Almaty to New York'],['21.7×','faster than a Boeing 777'],['15','cities, solved one by one'],['<1%','off SpaceX’s announced time']],
 how:['Numerical integration in polar coordinates, with a standard atmosphere, changing mass and Earth’s rotation','Burnout speed and altitude solved for each city, for cabins of 100, 400 and 1,000 seats','Checked against Kepler’s analytical solution and SpaceX’s New York to Shanghai figure: 38.8 against 39 minutes','Found and fixed a range bug that left New York 1,256 km short, then recomputed all 15 routes'],
 lim:['About 47 times the energy per passenger of a 777 on the 100-seat New York flight, and 38 t of CO₂ per seat.','Almaty ranks last of six candidate hubs. It keeps only the long-haul niche.','The shortest route, Delhi, exceeds 4 g.']},
bashir:{role:'Commissioned by the client. Design and development',
 why:'A luxury sourcing brand in Kazakhstan needed a site that feels like a private gallery, not a shop. Typography, spacing and motion carry it.',
 how:['Six cinematic pages with scroll choreography and smooth scrolling','A filterable catalogue presented as a private collection','An inquiry flow for clients who expect personal contact']},
stage:{role:'Founder. I built all five parts: server, app, dashboard, firmware and the model’s lights',
 why:'Volcanoes give signs before an eruption, but the warning has to reach people in time. CASCADE looks at Merapi in Indonesia: satellites find where it is dangerous, ground stations confirm it, and the phone says what to do.',
 num:[['24 h','competition'],['5','parts, from firmware to app'],['2+','stations needed to raise a flag'],['3','languages: RU, EN, ID']],
 how:['Ground signal: a rolling 60-second correlation between gas pairs. When one gas moves and its pair does not, the link is breaking','Space signal: SO₂ within 50 km above twice the background, on the real NASA GIBS layer','Levels follow the aviation colour code. Red is only proposed by the server and must be confirmed by a person','Lahar risk from three conditions and a 48-hour rain window','One TypeScript engine on the server and in the app, so the app works offline'],
 lim:['The probability model uses weights set by hand. It is not trained.','Station and satellite data in the demo are simulated.','The ESP32 firmware has not yet run on hardware.'],
 src:['Android app (APK)','https://cascade-early-warning.vercel.app/CASCADE.apk']},
ly:{role:'Initiator and lead organiser. Started together with Georgy Lakhonin',
 why:'One brief, four days for a working prototype, and a jury to defend it to: that was LyHackathon at Lyceum No. 166 in Almaty. It brought together 78 students in 20 teams, from every grade from 7 to 11. I led the preparation, wrote the regulations, the task and the judging criteria, and built the site where teams registered.',
 num:[['78','students'],['20','teams'],['7–11','school grades'],['4 days','from brief to final']],
 how:['Registration goes to Postgres and is copied to a Google Sheet. Failed copies are retried automatically','Organiser panel with search, export and sync status, behind a signed 12-hour session','Built for minors’ data: parental consent, parameterised SQL, rate limits, strict CSP, private pages kept out of search','Bilingual site, RU and EN, with a WebGL2 voxel logo']}}
const REVIEW={q:'For a school project, this is a high level of independence.',v:'Recommended for defence',by:'V. F. Grishchenko, Cand. Sc. (Phys.–Math.)',r:'Head of the Space Systems Reliability Laboratory, Institute of the Ionosphere. Vice-President of the Small Academy of Sciences of Kazakhstan. 2026.'}
// place, title, detail, date, certificate image, what the certificate says in English
const PRIZE=[
['1st','TechVision Hackathon 2026','Smart City & GreenTech track, Nazarbayev University, Astana. Project: AUA','Jul 2026','tv'],
['1st','50th Conference of the Small Academy of Sciences of Kazakhstan','National research conference, geophysics section. First-degree diploma','2026','man','First-degree diploma, geophysics section. 50th Republican Scientific and Practical Conference “Modern Science and Youth: Dialogue of Generations”'],
['1st','49th Conference of the Small Academy of Sciences of Kazakhstan','National research conference, geophysics section, Al-Farabi Kazakh National University','May 2025'],
['1st','Future with AI 2025','International hackathon, UX/UI category, Senior level','2025','future','1st place, Senior level, UX/UI category'],
['2nd','AI-Physics-Math-Chemistry-Tech Conference','V School-Student Scientific & Technical Conference, Almaty. With Osman Malsagov','Mar 2026','teniz','2nd place, V School and Student Scientific and Technical Conference, 11 March 2026'],
['2nd','ZERTTE Championship 2025','Almaty science and engineering competition, microcontroller programming','2025','zertte','2nd place, Almaty city science and engineering competition, microcontroller programming'],
['3rd','Almaty International Hackathon 2026','Technology & Science track, 24-hour startup competition. Project: CASCADE','Dec 2026','aih'],
['3rd','Aubakirov Readings 2026','International youth research conference, Civil Aviation Academy, Almaty','2026','aubakirov','3rd place diploma, International Youth Scientific and Practical Conference “Aubakirov Readings”']]
const CERTS=()=>[...PRIZE.filter(p=>p[4]),THANKS]
const THANKS=['Letter','National Academy of Sciences of Kazakhstan','Letter of appreciation for the 1st Forum of Young Researchers, signed by the Academy’s president','2025','thanks','Letter of appreciation for active participation in the 1st Forum of Young Researchers, “for demonstrating exceptional enthusiasm and creative abilities”']
const ALSO=[
['2026','Kazakhstan Smart Space','5th international competition in space technology and engineering, Satbayev University. Took part in the final, with more than 80 teams','Apr 2026'],
['2026','Almaty Technological University','International scientific and practical conference. Participant',''],
['2025','Robotics for Good Youth Challenge','AI for Good, Haileybury Almaty and Daryn. Participant','Nov 2025'],
['2025','Institute of the Ionosphere','Presented the earthquake research to its scientists','May 2025']]
const COURSES=[
['2026','GenAI Job Simulation','BCG X, on Forage. Data extraction, first analysis and a financial chatbot','','/certificates/bcgx-genai-2026.pdf'],
['2026','Web development in Python','FunCode. Django, Jinja and databases: a game search, a marketplace, a blog','72 h'],
['2025','UX/UI design, second year','FunCode. Multi-page and mobile interfaces in Figma','72 h'],
['2024','UI/UX interface design','Algoritmika. Composition, typography, prototyping','72 h'],
['2023','Front-end development','Algoritmika. HTML, CSS and JavaScript','64 h'],
['c. 2023','Python Pro','Algoritmika. Classes, PyGame, PyQt5, my own text-encryption program','64 h'],
['c. 2022','Python Start','Algoritmika. Python basics and games, ending in a team hackathon','64 h'],
['2021','Games in Unity, C#','Algoritmika. Object-oriented programming, scripted 2D games','64 h'],
['2019','Data Master','Algoritmika. A chatbot for the Mars Station project','']]
const SKILL=[
['Languages','Python, TypeScript, JavaScript, C#, SQL'],
['Web','React, Next.js, Node.js, Fastify, PostgreSQL, SQLite, Prisma, Django'],
['Data and models','Forecasting with boosted trees, anomaly detection, NumPy, SciPy, numerical simulation'],
['Hardware','ESP8266, ESP32, gas sensors'],
['Security','HMAC signing, session security, CSP, schema validation, rate limits'],
['Design','UX/UI, Figma, typography, motion (GSAP), WebGL, Three.js']]
// More questions the guide can answer. Existing answers keep the numbers their voice clips were recorded under.
ANSWERS.forEach((a,i)=>a.v='a'+i)
ANSWERS.splice(2,0,
{k:/^\/overview|overview|resume|résumé|\bcv\b|summary|резюме|кратко/i,ov:1,v:'b0',t:'Here is everything on one page: projects, research, prizes, skills and courses. You can save it as a PDF.'},
{k:/limit|unfinished|not work|weak|honest|simulat|огранич|недостат/i,v:'b1',t:'Each project says what it cannot do yet. In AUA one station is real and six are simulated. The CASCADE model uses weights set by hand. And the flight study concludes that Almaty ranks last of six candidate hubs.'},
{k:/review|recommend|expert|рецензи|отзыв/i,ov:'ov-review',v:'b2',t:'AUA was reviewed by V. F. Grishchenko of the Institute of the Ionosphere and recommended for defence. The review calls it a high level of independence for a school project.'},
{k:/skill|stack|technolog|programming lang|навык|стек/i,ov:'ov-skills',v:'b3',t:'Python, TypeScript, C# and SQL. React and Next.js on the web, Node.js and Postgres behind it, ESP8266 sensors, forecasting models, and interface design.'},
{k:/course|hours|learned|курс/i,ov:'ov-path',v:'b4',t:'Seven long courses since 2021, 472 academic hours in total: Unity, Python, front-end, interface design and Django. The latest is a GenAI job simulation by BCG X.'},
{k:/team(?!s of)|role|together|alone|co-?author|команд|роль/i,v:'b5',t:'AUA came from Team Chilli Express, and its review credits Amin with the station, the architecture and the algorithms. Amin founded and built CASCADE and Almaty Hub. Amin is also one of the two co-founders of the earthquake project.'})
