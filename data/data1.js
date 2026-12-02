window.CH = window.CH || [];

/* ============================================================
   1. OSNOVE STREŽNIŠKIH SISTEMOV
   ============================================================ */
CH.push({
  id: "osnove",
  title: "Osnove strežniških sistemov",
  icon: "🖥️",
  read: `
<h3>Kaj je strežniški sistem?</h3>
<p><b>Strežniški sistem</b> je celota strojne opreme, operacijskega sistema in storitev, ki drugim napravam (odjemalcem) v omrežju zagotavlja storitve – npr. prijavo, datoteke, spletne strani, razreševanje imen.</p>
<p>Ni samo »škatla«. Strežniški sistem sestavljajo:</p>
<ul>
  <li><b>Strojna oprema (HW)</b> – procesor, ECC pomnilnik, diski z RAID krmilnikom, redundantni napajalniki, več mrežnih vmesnikov, BMC za oddaljeno upravljanje (iDRAC, iLO, IPMI).</li>
  <li><b>Operacijski sistem</b> – strežniški OS (Windows Server, Ubuntu Server, RHEL …), ki je narejen za mnogo sočasnih odjemalcev, dolgo podporo in lahko teče brez grafičnega vmesnika.</li>
  <li><b>Storitve / vloge</b> – DNS, DHCP, AD, datotečni, spletni strežnik …</li>
  <li><b>Konfiguracije, uporabniki in pravice</b>.</li>
  <li><b>Postopki</b> – posodabljanje (patching), varnostno kopiranje (backup), nadzor (monitoring).</li>
  <li><b>Dokumentacija</b> – je del sistema; brez nje sistema ne more vzdrževati nihče drug.</li>
</ul>
<div class="tip">Formula za zapomnit: <b>HW + OS + storitve + konfiguracija + uporabniki/pravice + postopki + dokumentacija</b>.</div>

<h3>Strežnik kot naprava vs. strežnik kot vloga</h3>
<ul>
  <li><b>Strežnik kot naprava</b> = fizični (ali navidezni) računalnik, običajno zmogljivejši in zanesljivejši (rack 1U/2U, blade, stolp, ECC RAM, hot-swap diski).</li>
  <li><b>Strežnik kot vloga</b> = program/naprava, ki <i>ponuja storitev</i>. Odjemalec je tisti, ki storitev <i>zahteva</i>.</li>
</ul>
<p>Zato pravimo, da je strežnik <b>vloga, ne naprava</b>: navaden prenosnik, na katerem teče spletni strežnik, je v tistem trenutku strežnik. In obratno: zmogljiv »strežnik« je lahko hkrati odjemalec (npr. ko sprašuje DNS ali prenaša posodobitve).</p>

<h3>Model odjemalec–strežnik (client–server)</h3>
<ul>
  <li>Komunikacija poteka po principu <b>zahteva → odgovor (request → response)</b>.</li>
  <li>Storitev na strežniku <b>posluša na vratih (port)</b>, npr. HTTPS na 443.</li>
  <li>Odjemalec pošlje zahtevo na IP naslov + vrata, strežnik jo obdela in vrne odgovor.</li>
  <li>Podatki in nadzor so <b>centralizirani</b> na strežniku.</li>
</ul>
<div class="flow">
  <div>🧑‍💻 Odjemalec (brskalnik)</div>
  <div class="arrow">1. zahteva: <code>GET /index.html</code> →</div>
  <div>🖥️ Spletni strežnik :443</div>
  <div class="arrow">← 2. odgovor: <code>200 OK</code> + vsebina</div>
</div>
<p><b>Potek:</b> (1) odjemalec razreši ime v IP (DNS), (2) vzpostavi povezavo na vrata storitve (pri HTTPS še TLS), (3) pošlje zahtevo, (4) strežnik obdela zahtevo (prebere datoteko, vpraša bazo …), (5) vrne odgovor s statusno kodo in vsebino, (6) odjemalec prikaže rezultat.</p>
<table>
<tr><th>Storitev</th><th>Vrata</th></tr>
<tr><td>HTTP</td><td>80</td></tr>
<tr><td>HTTPS</td><td>443</td></tr>
<tr><td>DNS</td><td>53</td></tr>
<tr><td>SMB (datoteke)</td><td>445</td></tr>
<tr><td>DHCP</td><td>67 (strežnik) / 68 (odjemalec)</td></tr>
<tr><td>LDAP / Kerberos</td><td>389 / 88</td></tr>
<tr><td>SSH / RDP</td><td>22 / 3389</td></tr>
</table>

<h3>Model vsak z vsakim (peer-to-peer)</h3>
<ul>
  <li>Vsako vozlišče je hkrati odjemalec in strežnik.</li>
  <li>Ni osrednjega strežnika → <b>ni ene same točke odpovedi</b>.</li>
  <li>Težje upravljanje, varnost in nadzor.</li>
  <li>Primeri: BitTorrent, delovna skupina Windows, verige blokov (blockchain).</li>
</ul>
<table>
<tr><th>Merilo</th><th>Odjemalec–strežnik</th><th>Vsak z vsakim</th></tr>
<tr><td>Upravljanje</td><td>centralno, enostavno</td><td>porazdeljeno, zahtevno</td></tr>
<tr><td>Varnost</td><td>enotna politika na strežniku</td><td>nastavitve na vsakem vozlišču</td></tr>
<tr><td>Točka odpovedi</td><td>strežnik (rešujemo z redundanco)</td><td>ni ene same</td></tr>
<tr><td>Skalabilnost</td><td>omejena z zmogljivostjo strežnika</td><td>raste s številom vozlišč</td></tr>
<tr><td>Stroški</td><td>višji (strežnik, licence, skrbnik)</td><td>nizki začetni</td></tr>
<tr><td>Uporaba</td><td>podjetja, šole, spletne storitve</td><td>majhna omrežja, izmenjava datotek</td></tr>
</table>

<h3>Storitev (service) vs. vloga (role)</h3>
<ul>
  <li><b>Storitev</b> = konkreten <b>proces / daemon</b>, ki teče v OS (npr. <code>named</code> pri BIND, <code>nginx</code>, Windows storitev »DNS Server«).</li>
  <li><b>Vloga</b> = <b>namen</b> strežnika v infrastrukturi (npr. »ta strežnik je DNS strežnik podjetja«). Vlogo izvaja ena ali več storitev.</li>
  <li>Primer: <i>vloga DNS</i> vs. <i>storitev</i> BIND (Linux) ali Windows DNS. V Windows Server dodajamo »Roles and Features«, ki namestijo storitve.</li>
</ul>

<h3>Ista naprava kot odjemalec in strežnik – primeri</h3>
<ul>
  <li><b>Domenski krmilnik (DC)</b>: je strežnik za prijave (Kerberos/LDAP) in DNS, hkrati pa je <i>odjemalec</i> drugemu DC pri replikaciji in zunanjemu DNS prek posredovalnikov (forwarders).</li>
  <li><b>Spletni strežnik z aplikacijo</b>: brskalnikom streže strani (strežnik), sam pa je odjemalec podatkovne baze.</li>
  <li><b>Reverse proxy</b> (Nginx): strežnik za uporabnike, odjemalec za aplikacije v ozadju.</li>
  <li><b>BitTorrent / P2P</b>: vsak računalnik hkrati prenaša (odjemalec) in deli (strežnik).</li>
  <li>Domači računalnik z deljeno mapo, ki hkrati brska po spletu.</li>
</ul>

<h3>Kdaj »strežnik deluje«? – merila pravilnega delovanja</h3>
<ol>
  <li><b>Razpoložljivost (availability)</b> – storitev je dosegljiva, ko jo potrebujemo (npr. 99,9 %).</li>
  <li><b>Zmogljivost (performance)</b> – odziva se dovolj hitro tudi pod obremenitvijo.</li>
  <li><b>Zanesljivost (reliability)</b> – deluje pravilno in dosledno, brez napak in nepričakovanih izpadov.</li>
  <li><b>Varnost (security)</b> – zaupnost, celovitost, razpoložljivost (CIA); dostop imajo samo pooblaščeni.</li>
  <li><b>Obnovljivost (recoverability)</b> – ob okvari ga lahko obnovimo v dogovorjenem času (RTO) z dogovorjeno izgubo podatkov (RPO).</li>
</ol>
<div class="tip">Kratica za zapomnit: <b>R-Z-Z-V-O</b> – Razpoložljivost, Zmogljivost, Zanesljivost, Varnost, Obnovljivost.</div>
`,
  exam: [
    { q: "Kaj je strežniški sistem? Opiši njegove osnovne komponente.",
      a: "Strežniški sistem je celota strojne opreme, OS in storitev, ki odjemalcem v omrežju zagotavlja storitve. Komponente: <b>strojna oprema</b> (CPU, ECC RAM, diski z RAID, redundantni napajalniki, več NIC, BMC – iDRAC/iLO), <b>operacijski sistem</b> (Windows Server, Linux – za mnogo odjemalcev, dolga podpora, lahko brez GUI), <b>storitve/vloge</b> (DNS, DHCP, AD, datotečni, spletni). Poleg tega še konfiguracije, uporabniki in pravice, postopki (patching, backup, monitoring) in dokumentacija." },
    { q: "Pojasni razliko med strežnikom kot napravo in strežnikom kot vlogo v omrežju.",
      a: "<b>Naprava</b> = fizični/navidezni računalnik (pogosto zmogljiv, z redundanco). <b>Vloga</b> = kdor <i>ponuja storitev</i>; odjemalec jo <i>zahteva</i>. Strežnik je vloga, ne naprava: prenosnik s spletnim strežnikom je strežnik, »strežniška« naprava pa je lahko hkrati odjemalec (npr. DNS, posodobitve)." },
    { q: "Razloži client–server model in kako poteka request–response komunikacija.",
      a: "Odjemalec zahteva storitev, strežnik jo ponuja; podatki in nadzor so centralni. Storitev posluša na vratih (HTTP 80, HTTPS 443, DNS 53, SMB 445). Potek: odjemalec razreši ime (DNS) → vzpostavi povezavo na IP:vrata → pošlje zahtevo (npr. <code>GET /index.html</code>) → strežnik jo obdela → vrne odgovor (npr. <code>200 OK</code> + vsebina) → odjemalec prikaže rezultat." },
    { q: "Pojasni razliko med storitvijo (service) in vlogo (role) na strežniku.",
      a: "<b>Storitev</b> je tehnični proces/daemon, ki teče v OS (npr. BIND/<code>named</code>, nginx). <b>Vloga</b> je namen strežnika v infrastrukturi (npr. DNS strežnik podjetja). Vlogo izvaja ena ali več storitev. Primer: vloga DNS ↔ storitev BIND ali Windows DNS Server." },
    { q: "Opiši primer sistema, kjer je ista naprava hkrati odjemalec in strežnik.",
      a: "Spletni strežnik z aplikacijo: brskalnikom streže strani (strežnik), sam pa pošilja poizvedbe podatkovni bazi (odjemalec). Ali: domenski krmilnik je strežnik za prijave in DNS, hkrati pa odjemalec drugemu DC pri replikaciji in zunanjim DNS strežnikom prek posredovalnikov. Tudi P2P (BitTorrent) – vsako vozlišče prenaša in deli." },
    { q: "Katere lastnosti morajo biti zagotovljene, da strežniški sistem deluje pravilno?",
      a: "<b>Razpoložljivost</b> (dosegljiv, ko ga potrebujemo), <b>zmogljivost</b> (dovolj hiter odziv), <b>zanesljivost</b> (deluje pravilno in dosledno), <b>varnost</b> (CIA – samo pooblaščeni, podatki nespremenjeni), <b>obnovljivost</b> (ga lahko obnovimo v okviru RTO/RPO)." },
    { q: "Navedi dve prednosti in dve slabosti modela vsak z vsakim.",
      a: "Prednosti: ni ene same točke odpovedi; nizki začetni stroški; skalabilnost raste s številom vozlišč. Slabosti: težje upravljanje (nastavitve na vsakem vozlišču), slabša varnost in nadzor, ni centralnih podatkov." }
  ],
  mcq: [
    { q: "Katera trditev najbolje opiše strežnik?", o: ["Strežnik je vloga – kdor ponuja storitev", "Strežnik je vedno rack naprava z ECC pomnilnikom", "Strežnik je vsak računalnik z Windows Server", "Strežnik je naprava brez grafičnega vmesnika"], c: 0, e: "Strežnik je vloga: ponuja storitev. Isti računalnik je lahko hkrati odjemalec in strežnik." },
    { q: "Kaj NI osnovna komponenta strežniškega sistema?", o: ["Brskalnik odjemalca", "Strojna oprema", "Operacijski sistem", "Storitve / vloge"], c: 0, e: "Strežniški sistem = HW + OS + storitve (+ konfiguracija, uporabniki, postopki, dokumentacija). Brskalnik je del odjemalca." },
    { q: "Na katerih vratih privzeto posluša HTTPS?", o: ["443", "80", "445", "53"], c: 0, e: "HTTP 80, HTTPS 443, SMB 445, DNS 53." },
    { q: "Na katerih vratih deluje SMB (deljenje datotek v Windows)?", o: ["445", "443", "389", "2049"], c: 0, e: "SMB 445; NFS 2049; LDAP 389." },
    { q: "Kaj je »storitev« (service) na strežniku?", o: ["Proces/daemon, ki teče v OS", "Namen strežnika v infrastrukturi", "Pogodba o ravni storitve", "Fizični del strojne opreme"], c: 0, e: "Storitev = tehnični proces (npr. nginx, named). Vloga = namen (npr. DNS strežnik)." },
    { q: "Kaj je glavna prednost modela vsak z vsakim?", o: ["Ni ene same točke odpovedi", "Centralno upravljanje pravic", "Enotna varnostna politika", "Enostavno varnostno kopiranje"], c: 0, e: "P2P nima osrednjega strežnika, zato nima ene same točke odpovedi – je pa težje upravljati." },
    { q: "Kateri primer je model vsak z vsakim?", o: ["BitTorrent", "Spletna trgovina", "Active Directory domena", "E-poštni strežnik podjetja"], c: 0, e: "Primeri P2P: BitTorrent, delovna skupina Windows, verige blokov." },
    { q: "Kaj NI eno od meril, da »strežnik deluje«?", o: ["Estetika uporabniškega vmesnika", "Razpoložljivost", "Obnovljivost", "Zmogljivost"], c: 0, e: "Merila: razpoložljivost, zmogljivost, zanesljivost, varnost, obnovljivost." },
    { q: "Kaj pošlje spletni strežnik, ko je zahteva uspešna?", o: ["200 OK + vsebino", "404 Not Found", "301 Redirect vedno", "Paket DHCP ACK"], c: 0, e: "Uspešen odgovor HTTP je 200 OK z vsebino." },
    { q: "Kateri sistem je hkrati odjemalec in strežnik?", o: ["Spletna aplikacija, ki streže strani in poizveduje v bazo", "Tiskalnik, ki samo tiska", "Monitor", "Stikalo brez upravljanja"], c: 0, e: "Aplikacija je strežnik za brskalnik in odjemalec za podatkovno bazo." },
    { q: "Model odjemalec–strežnik ima tipično …", o: ["centralne podatke in nadzor", "nastavitve na vsakem vozlišču posebej", "brez točke odpovedi", "nič stroškov za licence"], c: 0, e: "Client–server: centralni podatki in nadzor; strežnik je potencialna točka odpovedi (rešujemo z redundanco)." }
  ],
  cards: [
    ["Strežnik kot vloga", "Kdor ponuja storitev; odjemalec jo zahteva. Ista naprava je lahko oboje."],
    ["Komponente strežniškega sistema", "HW + OS + storitve/vloge + konfiguracije + uporabniki/pravice + postopki (patch, backup, monitoring) + dokumentacija"],
    ["Request–response", "Odjemalec pošlje zahtevo na IP:vrata, strežnik jo obdela in vrne odgovor (npr. GET /index.html → 200 OK)"],
    ["Vrata: HTTP / HTTPS", "80 / 443"],
    ["Vrata: DNS / SMB", "53 / 445"],
    ["Vrata: DHCP", "UDP 67 (strežnik) / 68 (odjemalec)"],
    ["Vrata: LDAP / Kerberos", "389 / 88"],
    ["Vrata: SSH / RDP", "22 / 3389"],
    ["Storitev (service)", "Proces/daemon v OS, npr. nginx, BIND"],
    ["Vloga (role)", "Namen strežnika v infrastrukturi, npr. DNS strežnik podjetja"],
    ["Peer-to-peer", "Vsako vozlišče je odjemalec in strežnik; ni SPOF, a težje upravljanje in varnost"],
    ["5 meril delovanja", "Razpoložljivost, zmogljivost, zanesljivost, varnost, obnovljivost"]
  ]
});

/* ============================================================
   2. DELOVANJE IN UPRAVLJANJE STREŽNIKOV
   ============================================================ */
CH.push({
  id: "upravljanje",
  title: "Delovanje in upravljanje strežnikov",
  icon: "🛠️",
  read: `
<h3>Sistemski inženiring vs. sistemska administracija</h3>
<table>
<tr><th></th><th>Inženiring</th><th>Administracija</th></tr>
<tr><td>Fokus</td><td>arhitektura, standardi, visoka razpoložljivost (HA), kapacitete</td><td>konfiguracije, uporabniki, incidenti, vzdrževanje</td></tr>
<tr><td>Miselnost</td><td><b>preprečevanje</b> (načrtuje, da do težav ne pride)</td><td><b>odpravljanje</b> (skrbi za vsakdanje delovanje)</td></tr>
<tr><td>Časovni okvir</td><td>dolgoročno – načrt, zasnova</td><td>sprotno – operativa</td></tr>
<tr><td>SPOF</td><td>prepozna SPOF in ga odpravi v zasnovi</td><td>spremlja stanje in ukrepa ob okvari</td></tr>
<tr><td>Primer</td><td>zasnuje gručo dveh DC, RAID, 3-2-1 backup</td><td>doda uporabnika, namesti popravek, obnovi datoteko</td></tr>
</table>

<h3>Dokumentacija – zakaj je del sistema</h3>
<ul>
  <li><b>Prenos znanja</b> – sistem mora znati vzdrževati tudi nekdo drug (dopust, bolniška, odhod sodelavca; »bus factor«).</li>
  <li><b>Hitrejši odziv na incidente</b> – ko gori, ni časa za ugibanje.</li>
  <li><b>Ponovljivost</b> – enake nastavitve na več strežnikih (npr. shranjeni PowerShell ukazi).</li>
  <li><b>Revizija in skladnost</b> (GDPR, ZVOP-2), načrtovanje sprememb.</li>
</ul>
<p><b>Kaj dokumentiramo – primeri:</b></p>
<ul>
  <li>arhitektura in omrežni diagram (IP naslovi, VLAN-i, odvisnosti),</li>
  <li>seznam strežnikov in vlog (ime, IP, OS, lastnik),</li>
  <li>nastavitve in odločitve (zakaj tako),</li>
  <li>postopki – runbooki (namestitev, obnova, odziv na incident),</li>
  <li>evidenca sprememb (change log), seznam licenc, kontakti dobaviteljev.</li>
</ul>
<div class="tip">Gesel nikoli ne pišemo v dokumentacijo v čistopisu – za to uporabimo upravitelja gesel / shrambo skrivnosti.</div>

<h3>Runbook</h3>
<p><b>Runbook</b> je zapisan postopek po korakih <b>»kaj naredim, ko …«</b> – npr. »ko odpove disk v RAID«, »ko DNS ne odgovarja«, »kako obnovim VM iz kopije«.</p>
<ul>
  <li>Omogoča, da tudi manj izkušen skrbnik pod pritiskom pravilno ukrepa.</li>
  <li>Zmanjša napake in čas izpada (krajši RTO).</li>
  <li>Prenaša znanje in standardizira odziv na incidente.</li>
  <li><b>Dober runbook preverimo tako, da ga izvede nekdo drug</b> (ali ga vadimo – npr. testna obnova) in ugotovimo, ali brez dodatnih vprašanj pride do cilja.</li>
</ul>

<h3>Change management (upravljanje sprememb)</h3>
<p>Spremembe so <b>glavni vir incidentov</b>: sistem, ki deluje, se pokvari najpogosteje takrat, ko ga nekdo spreminja (napačna nastavitev, nepreizkušena posodobitev, nepredvidena odvisnost, ni načrta povrnitve).</p>
<p><b>Koraki dobrega postopka spremembe:</b></p>
<ol>
  <li><b>Test</b> – spremembo preizkusimo v testnem okolju.</li>
  <li><b>Plan</b> – načrt: kaj, kdaj (vzdrževalno okno), kdo, vpliv, obveščanje uporabnikov, <b>načrt povrnitve</b>; po potrebi odobritev.</li>
  <li><b>Izvedba</b> – po načrtu; pred tem posnetek (snapshot) / varnostna kopija.</li>
  <li><b>Validacija</b> – preverimo, ali vse deluje (storitve, uporabniki, nadzor).</li>
  <li><b>Rollback</b> – če ne deluje, povrnemo prejšnje stanje.</li>
  <li><b>Evidenca</b> – zapis v change log (kdo, kaj, kdaj, zakaj).</li>
</ol>
<div class="case"><b>Iz prakse – CrowdStrike, 19. 7. 2024:</b> napačna vsebinska posodobitev varnostne programske opreme je bila hkrati poslana vsem odjemalcem → ~8,5 milijona Windows računalnikov z modrim zaslonom (letališča, bolnišnice, banke). Nauki: <b>postopna uvedba</b> (najprej majhna skupina – »kanarček«), testiranje tudi »samo vsebinskih« posodobitev, rollback mora delovati tudi, ko se sistem ne zažene, obnovitveni ključi (BitLocker) morajo biti dosegljivi.</div>

<h3>Patch management (upravljanje popravkov)</h3>
<p>Sistematično <b>spremljanje, testiranje, nameščanje in evidentiranje</b> varnostnih in drugih popravkov za OS in aplikacije.</p>
<ul>
  <li><b>Varnost</b> – popravki zaprejo znane ranljivosti (CVE). Napadalci jih izkoriščajo hitro po objavi.</li>
  <li><b>Stabilnost</b> – odpravljajo napake, puščanje pomnilnika, zrušitve.</li>
  <li><b>Podpora</b> – sistem po koncu podpore (EOL) ne dobiva več popravkov.</li>
  <li>Postopek: popis sistemov → spremljanje obvestil (CVE, SI-CERT, proizvajalci) → test na pilotni skupini → uvedba v vzdrževalnem oknu → preverjanje → evidenca.</li>
  <li>Orodja: Windows Update / WSUS, <code>apt update && apt full-upgrade</code>, centralno upravljanje.</li>
</ul>
<div class="case"><b>WannaCry, maj 2017:</b> črv se je širil prek ranljivosti v SMBv1 (EternalBlue). Popravek MS17-010 je bil na voljo <b>že od marca</b> – kdor ga je namestil, ni bil prizadet. Okuženih >200.000 računalnikov v ~150 državah (tudi britanski NHS).</div>

<h3>Branje dokumentacije in spremljanje novosti</h3>
<ul>
  <li>Linux: <code>man</code>, <code>--help</code>, <code>/usr/share/doc</code>; Windows: <code>Get-Help</code>, Microsoft Learn.</li>
  <li>RFC – standardi protokolov (npr. RFC 1034/1035 za DNS).</li>
  <li>Release notes, varnostna obvestila (CVE, SI-CERT), življenjski cikel podpore (EOL).</li>
</ul>
`,
  exam: [
    { q: "Razloži razliko med sistemskim inženiringom in sistemsko administracijo.",
      a: "<b>Inženiring</b> načrtuje: arhitektura, standardi, HA, kapacitete; miselnost <i>preprečevanja</i>, prepozna SPOF. <b>Administracija</b> skrbi za vsakdanje delovanje: konfiguracije, uporabniki, incidenti, vzdrževanje; miselnost <i>odpravljanja</i>, spremlja in ukrepa." },
    { q: "Zakaj je dokumentacija pomemben del strežniškega sistema? Navedi primere.",
      a: "Omogoča prenos znanja (sistem zna vzdrževati tudi drug), hitrejši odziv na incidente, ponovljivost nastavitev, revizijo in skladnost. Primeri: omrežni diagram in IP načrt, seznam strežnikov in vlog, nastavitve in odločitve, runbooki, change log, licence, kontakti. Gesel ne pišemo v čistopisu." },
    { q: "Kaj je runbook in zakaj je pomemben?",
      a: "Zapisan postopek po korakih »kaj naredim, ko …« (npr. odpove disk, obnova VM). Pomemben, ker omogoča pravilno ukrepanje pod pritiskom tudi manj izkušenim, skrajša izpad (RTO), zmanjša napake in prenaša znanje. Dobrega preverimo tako, da ga izvede nekdo drug ali ga vadimo." },
    { q: "Kaj pomeni change management in zakaj so spremembe pogosto vir incidentov?",
      a: "Nadzorovan postopek uvajanja sprememb v infrastrukturo. Spremembe so glavni vir incidentov, ker posegajo v delujoč sistem: napačne nastavitve, nepreizkušene posodobitve, nepredvidene odvisnosti, manjkajoč načrt povrnitve (primer CrowdStrike 2024)." },
    { q: "Opiši osnovne korake dobrega postopka spremembe.",
      a: "Test (v testnem okolju) → Plan (kaj, kdaj, kdo, vpliv, obveščanje, načrt povrnitve, odobritev) → Izvedba (prej snapshot/backup, vzdrževalno okno) → Validacija (preverimo delovanje) → Rollback (če ne deluje) → Evidenca v change log. Dobra praksa: postopna uvedba (kanarček)." },
    { q: "Pojasni koncept patch managementa in zakaj je pomemben.",
      a: "Sistematično spremljanje, testiranje, nameščanje in evidentiranje popravkov. Varnost: zapira znane ranljivosti (WannaCry – popravek MS17-010 je obstajal 2 meseca prej). Stabilnost: odpravlja napake in zrušitve. Sistemi po EOL ne dobivajo popravkov. Postopek: popis → spremljanje CVE → pilot → uvedba → preverjanje → evidenca." }
  ],
  mcq: [
    { q: "Katera dejavnost je tipično sistemski INŽENIRING?", o: ["Zasnova gruče in kapacitet", "Ponastavitev gesla uporabniku", "Namestitev popravka na en strežnik", "Odprava incidenta s tiskalnikom"], c: 0, e: "Inženiring = arhitektura, standardi, HA, kapacitete (preprečevanje)." },
    { q: "Kakšna je miselnost administracije v primerjavi z inženiringom?", o: ["Odpravljanje vs. preprečevanje", "Preprečevanje vs. odpravljanje", "Obe sta enaki", "Administracija skrbi samo za strojno opremo"], c: 0, e: "Administracija odpravlja (operativa), inženiring preprečuje (zasnova)." },
    { q: "Kaj je runbook?", o: ["Postopek po korakih »kaj naredim, ko …«", "Dnevnik vseh prijav v sistem", "Pogodba o ravni storitve", "Seznam licenc"], c: 0, e: "Runbook = zapisan postopek za določeno situacijo." },
    { q: "Kako najbolje preverimo, ali je runbook dober?", o: ["Izvede ga nekdo drug ali ga vadimo", "Preštejemo število strani", "Pošljemo ga dobavitelju", "Natisnemo ga"], c: 0, e: "Runbook je dober, če ga nekdo drug izvede brez dodatnih vprašanj." },
    { q: "Kaj je glavni vir incidentov v IT infrastrukturi?", o: ["Spremembe", "Kozmični žarki", "Preveč dokumentacije", "Prenizka temperatura"], c: 0, e: "Spremembe so najpogostejši vzrok incidentov – zato change management." },
    { q: "Pravilni vrstni red koraka spremembe je:", o: ["test → plan → izvedba → validacija → (rollback)", "izvedba → test → plan → validacija", "plan → izvedba → test → dokumentacija nikoli", "rollback → izvedba → test"], c: 0, e: "Test → plan → izvedba → validacija → rollback po potrebi + evidenca." },
    { q: "Kaj bi pri incidentu CrowdStrike (2024) preprečila postopna uvedba?", o: ["Da bi napaka prizadela samo majhno skupino (kanarček)", "Da bi bila posodobitev hitrejša", "Da ne bi potrebovali BitLocker", "Nič, ker je bila napaka v strojni opremi"], c: 0, e: "Postopna uvedba (canary) zazna napako na majhni skupini, preden doseže vse." },
    { q: "Zakaj je patch management pomemben?", o: ["Zapira znane ranljivosti in odpravlja napake", "Poveča število licenc", "Odstrani potrebo po varnostnih kopijah", "Izklopi požarni zid"], c: 0, e: "Popravki = varnost (CVE) + stabilnost." },
    { q: "Katera ranljivost je omogočila WannaCry?", o: ["SMBv1 (EternalBlue)", "Log4j", "RDP BlueKeep", "Heartbleed v OpenSSL"], c: 0, e: "WannaCry je izkoriščal SMBv1 – popravek MS17-010 je bil na voljo od marca 2017." },
    { q: "Kaj NE sodi v dokumentacijo strežniškega sistema?", o: ["Gesla v čistopisu", "Omrežni diagram", "Runbooki", "Evidenca sprememb"], c: 0, e: "Gesla hranimo v upravitelju gesel, nikoli v čistopisu v dokumentaciji." },
    { q: "Kaj naredimo TIK pred izvedbo večje spremembe na VM?", o: ["Posnetek (snapshot) ali varnostno kopijo", "Izbrišemo dnevnike", "Izklopimo nadzor", "Spremenimo IP"], c: 0, e: "Snapshot/backup omogoči hiter rollback." }
  ],
  cards: [
    ["Sistemski inženiring", "Arhitektura, standardi, HA, kapacitete – preprečevanje"],
    ["Sistemska administracija", "Konfiguracije, uporabniki, incidenti, vzdrževanje – odpravljanje"],
    ["Runbook", "Postopek po korakih »kaj naredim, ko …«; prenos znanja + odziv na incidente"],
    ["Change management – koraki", "Test → plan → izvedba → validacija → rollback + change log"],
    ["Zakaj so spremembe vir incidentov?", "Posegajo v delujoč sistem: napačne nastavitve, nepreizkušene posodobitve, nepredvidene odvisnosti, ni rollbacka"],
    ["Patch management", "Spremljanje, testiranje, nameščanje in evidentiranje popravkov → varnost + stabilnost"],
    ["Kanarček (canary)", "Postopna uvedba: sprememba najprej na majhni skupini"],
    ["CrowdStrike 2024", "Napačna posodobitev hkrati vsem → 8,5 mio Windows BSOD; nauk: postopna uvedba, testiranje, rollback"],
    ["WannaCry 2017", "SMBv1/EternalBlue; popravek MS17-010 obstajal od marca; nauk: patching, izklop SMBv1, segmentacija, offline backup"],
    ["Primeri dokumentacije", "Omrežni diagram, seznam strežnikov/vlog, nastavitve, runbooki, change log, licence"],
    ["EOL", "End of life – konec podpore, ni več varnostnih popravkov"]
  ]
});

/* ============================================================
   3. RAZPOLOŽLJIVOST IN VARNOST
   ============================================================ */
CH.push({
  id: "varnost",
  title: "Razpoložljivost in varnost",
  icon: "🛡️",
  read: `
<h3>SLA – Service Level Agreement</h3>
<p><b>SLA</b> je <b>dogovor o ravni storitve</b> med ponudnikom in naročnikom (npr. »razpoložljivost 99,9 % mesečno, odziv na kritičen incident v 1 uri«). Določa pričakovanja, merila, odgovornosti in posledice (npr. dobropis), če ravni ni doseženo.</p>
<p>Pomen: iz SLA izpeljemo, koliko redundance, ljudi in denarja potrebujemo. Višji SLA = višji stroški.</p>
<table>
<tr><th>Razpoložljivost</th><th>Dovoljen izpad na leto</th></tr>
<tr><td>99 %</td><td>3,65 dni</td></tr>
<tr><td>99,9 %</td><td>8,76 ure</td></tr>
<tr><td>99,99 %</td><td>52,6 minute</td></tr>
<tr><td>99,999 %</td><td>5,3 minute</td></tr>
</table>
<div class="tip">Vsaka dodatna »devetica« ≈ <b>10× manj</b> dovoljenega izpada in bistveno višji stroški. Izračun: (1 − razpoložljivost) × 8760 h. Npr. 0,001 × 8760 = 8,76 h.</div>

<h3>RTO in RPO</h3>
<ul>
  <li><b>RPO (Recovery Point Objective)</b> – največja sprejemljiva <b>izguba podatkov, merjena v času</b>. »Do katere točke nazaj se lahko vrnemo?« → določa <b>pogostost varnostnih kopij</b>. RPO 4 h ⇒ kopija vsaj vsake 4 ure.</li>
  <li><b>RTO (Recovery Time Objective)</b> – največji sprejemljiv <b>čas do ponovnega delovanja</b> storitve. → določa <b>postopek in hitrost obnove</b> (runbook, rezervna oprema, HA).</li>
</ul>
<div class="flow">
  <div>💾 zadnja kopija</div><div class="arrow">← RPO (izgubljeni podatki) →</div><div>💥 incident</div><div class="arrow">← RTO (čas izpada) →</div><div>✅ storitev spet deluje</div>
</div>
<div class="case"><b>GitLab, 31. 1. 2017:</b> skrbnik je pomotoma izbrisal ~300 GB produkcijske baze. Od <b>petih</b> mehanizmov kopiranja/replikacije <b>noben ni zanesljivo deloval</b>. Obnovili so iz ~6 ur stare kopije → <b>dejanski RPO 6 ur</b> namesto predvidenih nekaj minut. Nauk: <i>varnostna kopija, ki je nismo preizkusili z obnovo, ne obstaja</i>; opozorila o neuspešnem kopiranju morajo nekoga doseči.</div>

<h3>Triada CIA – trije cilji varnosti</h3>
<table>
<tr><th>Cilj</th><th>Pomen</th><th>Primeri ukrepov</th></tr>
<tr><td><b>C</b> – zaupnost (Confidentiality)</td><td>do podatkov dostopajo samo pooblaščeni</td><td>NTFS pravice, šifriranje, MFA</td></tr>
<tr><td><b>I</b> – celovitost (Integrity)</td><td>podatki niso nepooblaščeno spremenjeni</td><td>zgoščevalne vrednosti, podpisane posodobitve, revizijska sled</td></tr>
<tr><td><b>A</b> – razpoložljivost (Availability)</td><td>storitev je dosegljiva, ko jo potrebujemo</td><td>RAID, gruče, varnostne kopije, zaščita pred DoS</td></tr>
</table>

<h3>Varnostna politika – osnove</h3>
<ul>
  <li>najmanjši potrebni privilegiji (least privilege),</li>
  <li>upravljanje popravkov (patch management),</li>
  <li>utrjevanje sistema (hardening): izklop nepotrebnih storitev, požarni zid,</li>
  <li>močna avtentikacija: politika gesel, MFA,</li>
  <li>segmentacija omrežja,</li>
  <li>beleženje in revizija (logging/audit),</li>
  <li>skladnost s predpisi (GDPR, ZVOP-2).</li>
</ul>

<h3>Načelo najmanjših privilegijev (least privilege)</h3>
<p>Vsak uporabnik, proces ali storitev dobi <b>samo tiste pravice, ki jih nujno potrebuje za svoje delo – nič več</b> in samo za toliko časa, kot jih potrebuje.</p>
<ul>
  <li><b>Zakaj:</b> večina incidentov = napačne ali preveč pravic. Če je račun ukraden ali okužen, napadalec dobi le omejene pravice → manjša škoda (manjši »blast radius«).</li>
  <li>Zmanjša tudi škodo zaradi človeške napake.</li>
  <li><b>V praksi:</b> ločen skrbniški in vsakdanji račun, <code>sudo</code> namesto dela kot root, pravice skupinam (RBAC/AGDLP) ne posameznikom, čim manj članov Domain Admins, storitveni računi brez interaktivne prijave, kontejnerji ne kot root, redni pregledi pravic.</li>
</ul>

<h3>Segmentacija omrežja</h3>
<p>Razdelitev omrežja na <b>ločene dele (segmente)</b> – npr. z <b>VLAN-i</b>, podomrežji in požarnimi zidovi med njimi – in dovolitev samo potrebnega prometa med njimi.</p>
<ul>
  <li>Primeri segmentov: uporabniki, strežniki, upravljalsko omrežje (npr. 10.0.99.0/24 – samo od tam SSH/RDP), DMZ za javne strežnike, gostje, IoT/tiskalniki.</li>
  <li><b>Prispevek k varnosti:</b> omeji <b>širjenje napada</b> (lateralno gibanje, črvi kot WannaCry), zmanjša površino napada, ločuje občutljive sisteme, olajša nadzor prometa in omeji vpliv napake (npr. rogue DHCP le v enem segmentu).</li>
</ul>

<h3>Logiranje in auditiranje</h3>
<ul>
  <li><b>Logiranje (beleženje)</b> – sistem in storitve zapisujejo dogodke v dnevnike: prijave, napake, spremembe, zagone storitev (Windows Event Viewer, <code>journalctl</code>, syslog).</li>
  <li><b>Auditiranje (revizija)</b> – namenski nadzor in pregled <b>kdo je kaj naredil, kdaj in od kod</b> (npr. kdo je spremenil ACL, kdo se je prijavil, kdo je bil dodan v Domain Admins). <code>sudo</code> vsak ukaz zabeleži.</li>
  <li>Namen: odkrivanje napadov (npr. dogodek 4625 – neuspešna prijava), diagnostika težav, sledljivost (celovitost), forenzika, skladnost.</li>
  <li>Dobra praksa: <b>centralno zbiranje dnevnikov</b> (syslog, Graylog, ELK) – napadalec ne more enostavno izbrisati sledi; sinhroniziran čas (NTP); alarmi na pomembne dogodke.</li>
</ul>

<h3>Domino efekt – odvisnosti storitev</h3>
<p>Majhen izpad ene storitve povzroči velik vpliv, ker so druge storitve od nje odvisne.</p>
<div class="flow"><div>Omrežje</div><div class="arrow">→</div><div>DNS</div><div class="arrow">→</div><div>AD DS (prijava)</div><div class="arrow">→</div><div>Datotečni strežnik</div><div class="arrow">→</div><div>Uporabnik</div></div>
<p><b>Primer:</b> odpove DNS → odjemalci ne najdejo domenskega krmilnika (zapisi SRV) → prijava v domeno ne deluje → datotečni strežnik in aplikacije po imenu niso dosegljivi → e-pošta, intranet ne delujejo → uporabnik javi, da <i>»ne dela nič«</i>. Diagnostika gre po verigi odvisnosti <b>od spodaj navzgor</b>.</p>
<div class="case"><b>Facebook, 4. 10. 2021:</b> ukaz med vzdrževanjem hrbteničnega omrežja je prekinil povezave med podatkovnimi centri → DNS strežniki so se samodejno umaknili iz interneta (BGP) → Facebook, Instagram, WhatsApp ~6 ur nedosegljivi; odpovedala so tudi interna orodja in kartice za vstop – inženirji so morali fizično v podatkovne centre. Nauk: orodja za odpravo napak ne smejo biti odvisna od sistema, ki ga popravljamo; dostop out-of-band.</div>

<h3>Redundanca in visoka razpoložljivost</h3>
<ul>
  <li><b>SPOF (Single Point of Failure)</b> – komponenta, katere izpad ustavi storitev: disk, napajalnik, NIC, stikalo, edini DNS/DC, edini gostitelj VM … ali <b>človek</b>.</li>
  <li><b>N+1</b> – ena rezervna enota več, kot je potrebno.</li>
  <li><b>Gruča (cluster)</b>: aktivno–aktivno (oba delata, deljenje obremenitve) ali aktivno–pasivno (B prevzame ob izpadu A; srčni utrip – heartbeat, navidezni IP).</li>
  <li>Redundanca na vseh ravneh: disk, napajanje, omrežje, strežnik, lokacija.</li>
  <li><b>HA ≠ backup ≠ disaster recovery.</b> HA ohranja storitev dosegljivo; backup varuje podatke (tudi pred izbrisom, ki se pri HA takoj replicira).</li>
</ul>

<h3>RAID</h3>
<table>
<tr><th>Raven</th><th>Min. diskov</th><th>Kapaciteta</th><th>Preživi okvar</th><th>Uporaba</th></tr>
<tr><td>RAID 0 (striping)</td><td>2</td><td>n × C</td><td>0</td><td>hitrost, začasni podatki</td></tr>
<tr><td>RAID 1 (zrcaljenje)</td><td>2</td><td>C</td><td>1</td><td>sistemski disk</td></tr>
<tr><td>RAID 5 (paritet)</td><td>3</td><td>(n−1) × C</td><td>1</td><td>datotečni strežnik</td></tr>
<tr><td>RAID 6 (dvojna pariteta)</td><td>4</td><td>(n−2) × C</td><td>2</td><td>velika polja, arhiv</td></tr>
<tr><td>RAID 10 (1+0)</td><td>4</td><td>n/2 × C</td><td>1 (do 1 na zrcalo)</td><td>baze, VM</td></tr>
</table>
<p>Primer 4 × 4 TB: RAID 5 = 12 TB, RAID 6 = 8 TB, RAID 10 = 8 TB. 6 × 2 TB v RAID 6 = 8 TB.</p>
<ul>
  <li><b>RAID ni varnostna kopija!</b> Izbris, šifriranje (ransomware) ali okvara krmilnika se zgodi na vseh diskih hkrati.</li>
  <li>Ob okvari: polje gre v <b>degradirano stanje</b>; obnova (rebuild) dodatno obremeni ostale diske – <b>druga okvara med obnovo RAID 5 = izguba podatkov</b>. Hot spare začne obnovo takoj. Nadzor in alarmi sta nujna.</li>
</ul>
`,
  exam: [
    { q: "Kaj pomeni SLA in kakšen je njegov pomen v strežniških sistemih?",
      a: "<b>Service Level Agreement</b> – dogovor o ravni storitve med ponudnikom in naročnikom (npr. 99,9 % razpoložljivost, odzivni časi, posledice ob kršitvi). Pomen: postavi merljiva pričakovanja; iz njega izpeljemo zahteve po redundanci, nadzoru, ljudeh in stroških. 99,9 % = 8,76 h izpada/leto; vsaka devetica ≈ 10× manj." },
    { q: "Razloži pojma RTO in RPO ter njuno povezavo z varnostnim kopiranjem.",
      a: "<b>RPO</b> – največja sprejemljiva izguba podatkov v času (od zadnje kopije do incidenta) → določa <b>pogostost kopij</b> (RPO 4 h ⇒ kopija vsaj vsake 4 h). <b>RTO</b> – največji sprejemljiv čas do ponovnega delovanja → določa <b>postopek in hitrost obnove</b> (runbook, HA, rezervna oprema). Kopije moramo testirati z obnovo (GitLab 2017: dejanski RPO 6 h)." },
    { q: "Kaj pomeni načelo least privilege in zakaj je pomembno?",
      a: "Vsak uporabnik/proces dobi samo pravice, ki jih nujno potrebuje, in le za potreben čas. Pomembno, ker večina incidentov izhaja iz preveč pravic; ob kraji računa ali napaki je škoda omejena. Praksa: ločeni skrbniški računi, sudo, pravice skupinam (AGDLP), malo Domain Admins, storitveni računi brez interaktivne prijave, redni pregledi." },
    { q: "Kaj pomeni segmentacija omrežja in kako prispeva k varnosti?",
      a: "Razdelitev omrežja na ločene segmente (VLAN, podomrežja) s požarnimi zidovi med njimi; dovolimo samo potreben promet. Npr. uporabniki, strežniki, upravljalsko omrežje, DMZ, gostje. Omeji širjenje napada (WannaCry), zmanjša površino napada, ščiti občutljive sisteme, olajša nadzor." },
    { q: "Kaj pomeni logiranje in auditiranje v strežniških sistemih?",
      a: "<b>Logiranje</b> – beleženje dogodkov (prijave, napake, spremembe) v dnevnike (Event Viewer, journalctl, syslog). <b>Auditiranje</b> – revizija: kdo je kaj, kdaj in od kod naredil (sprememba ACL, članstvo v skupinah, sudo). Namen: odkrivanje napadov (dogodek 4625), diagnostika, sledljivost, forenzika, skladnost. Dnevnike zbiramo centralno (ELK, Graylog)." },
    { q: "Opiši primer, kako izpad ene storitve povzroči domino efekt.",
      a: "Odpove DNS → odjemalci ne najdejo DC (zapisi SRV) → prijava v domeno ne deluje → datotečni strežnik in aplikacije po imenu niso dosegljivi → uporabnik javi »ne dela nič«. Diagnostika od spodaj navzgor (omrežje → DNS → AD → storitev). Realni primer: Facebook 2021 – DNS umaknjen prek BGP, 6 h izpada, odpovedala tudi interna orodja." },
    { q: "Kaj je SPOF? Navedi tri primere.",
      a: "Single Point of Failure – komponenta, katere izpad ustavi storitev. Primeri: edini napajalnik, edini disk brez RAID, edini DNS strežnik/DC, edino stikalo, edini gostitelj VM, edini skrbnik, ki ve vse (človek)." },
    { q: "Zakaj RAID 1 ni varnostna kopija?",
      a: "Ker se vsaka sprememba – tudi pomoten izbris, okvara datotečnega sistema ali šifriranje z izsiljevalsko kodo – takoj zapiše na oba diska. RAID varuje razpoložljivost ob okvari diska, ne pa podatkov pred izgubo. Ni ločene kopije na drugem mediju/lokaciji." }
  ],
  mcq: [
    { q: "Podjetje zahteva 99,9 % razpoložljivost. Koliko izpada na leto je dovoljenega?", o: ["8,76 ure", "52,6 minute", "3,65 dni", "5,3 minute"], c: 0, e: "0,001 × 8760 h = 8,76 h." },
    { q: "Koliko izpada na leto dovoljuje 99,99 %?", o: ["52,6 minute", "8,76 ure", "5,3 minute", "3,65 dni"], c: 0, e: "0,0001 × 525.600 min ≈ 52,6 min." },
    { q: "Kaj določa RPO?", o: ["Največjo sprejemljivo izgubo podatkov (v času)", "Največji čas do ponovnega delovanja", "Število diskov v RAID", "Odstotek razpoložljivosti"], c: 0, e: "RPO = koliko podatkov (časovno) lahko izgubimo → pogostost kopij." },
    { q: "Kaj določa RTO?", o: ["Največji sprejemljiv čas do ponovnega delovanja", "Izgubo podatkov v času", "Ceno licenc", "Velikost varnostne kopije"], c: 0, e: "RTO = kako hitro moramo storitev obnoviti." },
    { q: "RPO je 4 ure. Kako pogosto mora vsaj teči varnostno kopiranje?", o: ["Vsaj vsake 4 ure", "Enkrat dnevno", "Enkrat tedensko", "Vsake 4 dni"], c: 0, e: "Med kopijama ne sme preteči več kot RPO." },
    { q: "Kateri cilj triade CIA ščiti MFA?", o: ["Zaupnost", "Razpoložljivost", "Celovitost", "Nobenega"], c: 0, e: "MFA preprečuje nepooblaščen dostop → zaupnost. Gruča ščiti razpoložljivost." },
    { q: "Kateri cilj CIA ščiti gruča strežnikov?", o: ["Razpoložljivost", "Zaupnost", "Celovitost", "Skladnost"], c: 0, e: "Gruča ohranja storitev dosegljivo." },
    { q: "Podpisane posodobitve in zgoščevalne vrednosti ščitijo …", o: ["celovitost", "razpoložljivost", "zaupnost", "zmogljivost"], c: 0, e: "Integrity – podatki niso nepooblaščeno spremenjeni." },
    { q: "Kaj pomeni least privilege?", o: ["Samo pravice, ki so nujno potrebne", "Vsi uporabniki so skrbniki", "Pravice dajemo posameznikom, ne skupinam", "Gesla se nikoli ne menjajo"], c: 0, e: "Najmanjši potrebni privilegiji – omeji škodo ob zlorabi ali napaki." },
    { q: "Kako segmentacija prispeva k varnosti?", o: ["Omeji širjenje napada med deli omrežja", "Poveča hitrost interneta", "Odpravi potrebo po geslih", "Nadomesti varnostne kopije"], c: 0, e: "VLAN/podomrežja + požarni zid omejijo lateralno gibanje napadalca ali črva." },
    { q: "Uporabniki javljajo, da »ne dela nič«. Kaj najprej preverite?", o: ["DNS", "Tiskalnik", "Velikost diska na odjemalcu", "Licenco Office"], c: 0, e: "DNS je v središču verige odvisnosti – njegov izpad podre prijavo, datoteke, splet." },
    { q: "Kaj je bil dejanski RPO v primeru GitLab 2017?", o: ["Približno 6 ur", "Nekaj minut", "0", "1 teden"], c: 0, e: "Noben od 5 mehanizmov ni zanesljivo deloval – obnovili so iz ~6 ur stare kopije." },
    { q: "Kaj je SPOF?", o: ["Komponenta, katere izpad ustavi storitev", "Vrsta RAID", "Protokol za nadzor", "Varnostna kopija"], c: 0, e: "Single Point of Failure." },
    { q: "Koliko uporabnega prostora da 6 diskov po 2 TB v RAID 6?", o: ["8 TB", "10 TB", "12 TB", "6 TB"], c: 0, e: "(n − 2) × C = 4 × 2 TB = 8 TB." },
    { q: "Koliko uporabnega prostora da 4 × 4 TB v RAID 5?", o: ["12 TB", "8 TB", "16 TB", "4 TB"], c: 0, e: "(n − 1) × C = 3 × 4 = 12 TB." },
    { q: "Katera raven RAID nima nobene tolerance okvare?", o: ["RAID 0", "RAID 1", "RAID 5", "RAID 6"], c: 0, e: "RAID 0 samo razprši podatke – okvara enega diska = izguba vsega." },
    { q: "Zakaj je druga okvara med obnovo RAID 5 kritična?", o: ["RAID 5 preživi le en okvarjen disk – druga okvara pomeni izgubo polja", "Ker se RAID 5 samodejno izklopi", "Ker obnova izbriše pariteto", "Ni kritična"], c: 0, e: "Med rebuildom so ostali diski dodatno obremenjeni; RAID 5 tolerira le 1 okvaro." },
    { q: "Kateri dogodek v Windows dnevniku pomeni neuspešno prijavo?", o: ["4625", "4624", "1074", "6008"], c: 0, e: "4625 – neuspešna prijava (4624 = uspešna)." }
  ],
  cards: [
    ["SLA", "Dogovor o ravni storitve (npr. 99,9 % razpoložljivost, odzivni časi, posledice)"],
    ["99 % / 99,9 %", "3,65 dni / 8,76 ure izpada na leto"],
    ["99,99 % / 99,999 %", "52,6 min / 5,3 min izpada na leto"],
    ["RPO", "Največja sprejemljiva izguba podatkov v času → pogostost kopij"],
    ["RTO", "Največji sprejemljiv čas do ponovnega delovanja → postopek obnove"],
    ["Triada CIA", "Zaupnost, celovitost, razpoložljivost"],
    ["Least privilege", "Samo nujno potrebne pravice, samo za potreben čas"],
    ["Segmentacija omrežja", "Delitev na VLAN-e/podomrežja s požarnim zidom → omeji širjenje napada"],
    ["Logiranje vs. auditiranje", "Beleženje dogodkov vs. revizija kdo–kaj–kdaj–od kod"],
    ["Domino efekt", "Izpad ene storitve (npr. DNS) podre odvisne (AD, datoteke) → »ne dela nič«"],
    ["SPOF", "Komponenta, katere izpad ustavi storitev (disk, napajalnik, edini DNS, človek)"],
    ["N+1", "Ena rezervna enota več, kot je potrebno"],
    ["Aktivno–pasivno", "B čaka in ob izpadu A prevzame (heartbeat, navidezni IP)"],
    ["RAID 5 / 6 kapaciteta", "(n−1)×C / (n−2)×C"],
    ["RAID 10", "Min. 4 diski, n/2 × C, zrcaljenje + razprševanje – baze, VM"],
    ["RAID ni …", "… varnostna kopija! (izbris/ransomware se zapiše na vse diske)"],
    ["Facebook 2021", "BGP umaknil DNS → 6 h izpada FB/IG/WA; nauk: out-of-band dostop"],
    ["GitLab 2017", "Izbris 300 GB, 5 mehanizmov kopiranja ni delovalo, dejanski RPO 6 h"]
  ]
});
