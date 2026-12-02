window.CH = window.CH || [];

/* ============================================================
   4. STREŽNIŠKE VLOGE
   ============================================================ */
CH.push({
  id: "vloge",
  title: "Strežniške vloge (DNS, DHCP, AD, datoteke, splet)",
  icon: "🧩",
  read: `
<h3>Tipične strežniške vloge</h3>
<table>
<tr><th>Vloga</th><th>Vrata</th><th>Namen</th></tr>
<tr><td>DNS</td><td>53</td><td>razreševanje imen v IP naslove</td></tr>
<tr><td>DHCP</td><td>67/68 UDP</td><td>samodejno dodeljevanje IP nastavitev</td></tr>
<tr><td>Imenik (AD DS / LDAP), Kerberos</td><td>389, 88</td><td>centralne identitete, prijava, politike</td></tr>
<tr><td>Datotečni strežnik</td><td>SMB 445, NFS 2049</td><td>centralna hramba in deljenje datotek</td></tr>
<tr><td>Spletni strežnik</td><td>80 / 443</td><td>strežba spletnih strani in aplikacij</td></tr>
<tr><td>Poštni strežnik</td><td>25, 587, 993</td><td>pošiljanje in prejemanje e-pošte</td></tr>
<tr><td>Podatkovna baza</td><td>npr. 3306, 1433</td><td>hramba podatkov za aplikacije</td></tr>
<tr><td>Varnostno kopiranje, nadzor</td><td>–</td><td>obnovljivost, spremljanje stanja</td></tr>
<tr><td>Virtualizacijski gostitelj</td><td>–</td><td>poganja navidezne stroje (Hyper-V, Proxmox)</td></tr>
</table>

<h3>DNS – Domain Name System</h3>
<p>DNS <b>prevaja imena v IP naslove</b> (ime je za človeka, IP za omrežje) in omogoča <b>odkrivanje storitev</b>. Je <b>porazdeljen, hierarhičen</b> sistem (koren . → TLD .si → domena podjetje.si). Pred DNS (1983) so uporabljali host tabele.</p>
<p><b>Potek poizvedbe:</b></p>
<ol>
  <li>Odjemalec vpraša <b>rekurzivni razreševalnik</b> (resolver, npr. DC): »www.podjetje.si?«</li>
  <li>Resolver odgovori iz <b>predpomnilnika</b> ali <b>iterativno</b> vpraša korenski strežnik → TLD (.si) → avtoritativni strežnik domene.</li>
  <li>Avtoritativni vrne odgovor (203.0.113.80), resolver ga shrani za čas <b>TTL</b> in vrne odjemalcu.</li>
</ol>
<p>TTL in predpomnjenje sta razlog, da spremembe niso vidne takoj.</p>
<table>
<tr><th>Zapis</th><th>Namen</th></tr>
<tr><td>A / AAAA</td><td>ime → IPv4 / IPv6</td></tr>
<tr><td>CNAME</td><td>vzdevek (alias)</td></tr>
<tr><td>MX</td><td>poštni strežnik domene (s prioriteto)</td></tr>
<tr><td>PTR</td><td>IP → ime (obratna cona)</td></tr>
<tr><td>NS</td><td>strežniki cone, delegacija</td></tr>
<tr><td>SOA</td><td>podatki o coni (serijska številka, časi) – en na cono</td></tr>
<tr><td>SRV</td><td>iskanje storitev, npr. _ldap._tcp → dc1:389</td></tr>
<tr><td>TXT</td><td>poljubno besedilo (SPF, preverjanje domene)</td></tr>
</table>
<p><b>DNS in AD:</b> AD brez DNS ne deluje – odjemalci najdejo DC z zapisi <b>SRV</b>. Odjemalci v domeni uporabljajo <b>samo notranji DNS</b> (nikoli 8.8.8.8 – tam ni zapisov SRV za vašo domeno); zunanja imena razrešuje notranji DNS prek <b>posredovalnikov (forwarders)</b>. Ime domene: poddomena lastne domene (ad.podjetje.si), ne .local.</p>

<h3>DHCP – Dynamic Host Configuration Protocol</h3>
<p>Samodejno dodeli odjemalcu <b>IP naslov, masko, privzeti prehod, DNS strežnike</b> in druge možnosti (ime domene …). Ročna nastavitev na mnogo odjemalcih ni realna.</p>
<p><b>Proces DORA</b> (UDP 67 strežnik / 68 odjemalec):</p>
<ol>
  <li><b>D</b>iscover – odjemalec (še brez IP) z <b>broadcastom</b> išče DHCP strežnik.</li>
  <li><b>O</b>ffer – strežnik ponudi prost naslov (npr. 10.0.10.50).</li>
  <li><b>R</b>equest – odjemalec zahteva ponujeni naslov (broadcast – drugi strežniki vidijo, da ni izbral njihovega).</li>
  <li><b>A</b>cknowledge – strežnik potrdi <b>zakup (lease)</b>, npr. za 8 h.</li>
</ol>
<p>Odjemalec zakup podaljšuje (običajno na polovici časa).</p>
<ul>
  <li><b>Obseg (scope)</b> – razpon naslovov, ki jih strežnik dodeljuje.</li>
  <li><b>Lease time</b> – koliko časa odjemalec drži naslov.</li>
  <li><b>Izključitve</b> – naslovi za strežnike, tiskalnike (statični).</li>
  <li><b>Rezervacije</b> – vedno isti IP za določen MAC naslov.</li>
  <li><b>Možnosti (options)</b> – prehod, DNS, ime domene …</li>
  <li>Broadcast ne gre čez usmerjevalnik → <b>DHCP relay (ip helper)</b>.</li>
  <li>Redundanca: <b>DHCP failover</b> (deljenje obremenitve / vroča rezerva) ali starejši razdeljen obseg 80/20.</li>
  <li><b>Rogue DHCP</b> lahko ohromi omrežje → avtorizacija DHCP v AD, <b>DHCP snooping</b> na stikalih.</li>
  <li>Naslov <b>169.254.x.x (APIPA)</b> = DHCP ni uspel.</li>
</ul>

<h3>Imeniške storitve – Active Directory in LDAP</h3>
<p><b>Imeniška storitev</b> je centralna baza identitet in virov: uporabniki, skupine, računalniki, politike. <b>LDAP</b> (389) je protokol za dostop do imenika; <b>Active Directory Domain Services</b> je Microsoftova imeniška storitev, ki temelji na <b>LDAP + Kerberos + DNS</b> (od leta 2000). Na Linuxu npr. OpenLDAP, FreeIPA.</p>
<p><b>Vloga:</b> centralna avtentikacija (kdo si) in avtorizacija (kaj smeš), enotna prijava (SSO), centralno upravljanje uporabnikov, računalnikov in politik (GPO). Brez nje: 50 računalnikov = 50 ločenih baz računov in gesel (delovna skupina).</p>
<table>
<tr><th>Pojem</th><th>Pomen</th></tr>
<tr><td>Domena</td><td>skupna baza računov in politik (ad.podjetje.si)</td></tr>
<tr><td>Domenski krmilnik (DC)</td><td>strežnik s kopijo baze AD, preverja prijave (vsaj 2!)</td></tr>
<tr><td>Gozd</td><td>ena ali več domen; meja zaupanja in varnosti</td></tr>
<tr><td>Replikacija</td><td>spremembe se samodejno prenesejo na vse DC</td></tr>
<tr><td>Globalni katalog</td><td>delni seznam objektov vseh domen gozda</td></tr>
<tr><td>Mesta (sites)</td><td>fizične lokacije; nadzor replikacije</td></tr>
<tr><td>OU</td><td>organizacijska enota: organizacija, delegacija, povezava GPO</td></tr>
</table>
<p><b>Objekti:</b> User (oseba ali storitveni račun), Group, Computer, OU.</p>
<p><b>Skupine:</b> Global (»kdo« – oddelek), Domain Local (»dostop« – pravice na viru), Universal (več domen). Security skupine dodeljujejo pravice, distribution so samo za e-pošto. <b>Pravice dajemo skupinam, ne posameznikom.</b></p>
<p><b>AGDLP:</b> <b>A</b>ccounts → <b>G</b>lobal → <b>D</b>omain <b>L</b>ocal → <b>P</b>ermissions. Npr. ana.novak → GG_Finance → DL_Finance_RW → pravica Spreminjanje na \\\\FS1\\Finance. Nov zaposleni: samo ga dodamo v GG_Finance.</p>
<p><b>GPO</b> (Group Policy Object) – centralne nastavitve (gesla, zaklep računa, požarni zid, posodobitve, preslikave pogonov). Vrstni red <b>LSDOU</b>: Lokalno → Site → Domena → OU (od zgornje proti spodnji); <b>kasnejši zmaga</b> (OU preglasi domeno).</p>
<p><b>Kerberos:</b> prijava brez pošiljanja gesla – uporabnik dobi od KDC (DC) vstopnico TGT, z njo zaprosi za vstopnico za storitev; strežnik preveri vstopnico, gesla ne vidi. Zahteva <b>usklajen čas</b> (privzeto največ 5 min razlike).</p>

<h3>Datotečni strežnik</h3>
<p>Omogoča <b>centralizirano hrambo in deljenje datotek</b> v omrežju.</p>
<ul>
  <li><b>Protokola:</b> SMB/CIFS (Windows; na Linuxu Samba), NFS (Linux/Unix). NAS = namenska naprava.</li>
  <li><b>Funkcije:</b> deljene mape (shares), <b>nadzor dostopa</b> (pravice deljenja + NTFS/UNIX pravice), <b>kvote</b>, <b>senčne kopije</b> (prejšnje različice), <b>ABE</b> (prikaz samo dostopnih map), revizija dostopa, varnostno kopiranje, šifriranje, preslikava pogonov prek GPO.</li>
  <li>Največ težav je pri <b>pravicah</b>.</li>
</ul>
<p><b>Efektivne pravice prek omrežja = presek pravic deljenja in NTFS – zmaga strožja.</b> Deljenje: Spreminjanje ∩ NTFS: Branje = <b>Branje</b>. Lokalno (ali prek RDP) velja samo NTFS. Dobra praksa: deljenje široko (Authenticated Users), natančne pravice na NTFS. Eksplicitni Deny preglasi Allow.</p>
<p>Varnost: SMBv1 izklopiti, vrata 445 nikoli v internet (WannaCry).</p>

<h3>Spletni strežnik</h3>
<ul>
  <li>Sprejme zahtevo <b>HTTP</b> (80) / <b>HTTPS</b> (443 – HTTP prek <b>TLS</b>) in vrne vsebino; streže statične strani ali posreduje aplikaciji (PHP, Node, Python …).</li>
  <li><b>Reverse proxy</b> (obratni posrednik, npr. Nginx): en javni naslov in certifikat, več aplikacij v ozadju. <b>Virtual hosts</b>: več strani na enem strežniku.</li>
  <li>Strežniki: <b>Apache</b> (širok ekosistem), <b>Nginx</b> (močan reverse proxy), <b>IIS</b> (Windows).</li>
  <li>Varnost: HTTPS (preusmeritev HTTP→HTTPS), certifikati z ACME/Let's Encrypt, minimalno odprta vrata, strežnik ne sme pisati v korensko mapo, posodobitve, WAF, omejevanje zahtev.</li>
</ul>
<table>
<tr><th>Koda</th><th>Pomen</th></tr>
<tr><td>200</td><td>OK</td></tr>
<tr><td>301 / 302</td><td>preusmeritev (npr. HTTP→HTTPS)</td></tr>
<tr><td>401 / 403</td><td>ni prijave / ni pravic</td></tr>
<tr><td>404</td><td>ni najdeno</td></tr>
<tr><td>500</td><td>napaka strežnika (aplikacija)</td></tr>
<tr><td>502 / 504</td><td>aplikacija za reverse proxyjem ne odgovarja</td></tr>
</table>

<h3>Diagnostika po korakih</h3>
<ol>
  <li>Ali imam IP? <code>ipconfig /all</code>, <code>ip a</code> (169.254.x.x = DHCP ni uspel)</li>
  <li>Ali dosežem prehod? <code>ping 10.0.10.1</code></li>
  <li>Ali deluje DNS? <code>nslookup dc1</code>, <code>Resolve-DnsName</code>, <code>dig</code> (ping IP dela, ping ime ne → DNS)</li>
  <li>Ali deluje storitev? <code>Test-NetConnection -Port 445</code>, <code>curl</code></li>
</ol>
`,
  exam: [
    { q: "Naštej nekaj tipičnih strežniških vlog in opiši namen vsake.",
      a: "<b>DNS</b> (53) – razreševanje imen. <b>DHCP</b> (67/68) – samodejno dodeljevanje IP nastavitev. <b>AD DS/LDAP</b> (389, Kerberos 88) – centralne identitete in prijava. <b>Datotečni</b> (SMB 445, NFS 2049) – centralna hramba datotek. <b>Spletni</b> (80/443) – strani in aplikacije. Še: poštni, podatkovna baza, varnostno kopiranje, nadzor, virtualizacijski gostitelj." },
    { q: "Kaj je DNS strežnik in kakšna je njegova vloga v omrežju?",
      a: "Prevaja imena v IP naslove (in obratno – PTR) ter omogoča odkrivanje storitev (SRV). Porazdeljen, hierarhičen sistem: odjemalec vpraša rekurzivni resolver, ta iterativno koren → TLD → avtoritativni; odgovor predpomni za TTL. Zapisi: A/AAAA, CNAME, MX, PTR, NS, SOA, SRV, TXT. Je temelj – AD brez DNS ne deluje, izpad DNS = »ne dela nič»." },
    { q: "Kaj je DHCP strežnik in kako poteka dodeljevanje IP naslovov?",
      a: "Samodejno dodeli IP, masko, prehod, DNS in druge možnosti. <b>DORA</b>: Discover (broadcast odjemalca) → Offer (strežnik ponudi naslov) → Request (odjemalec ga zahteva) → Acknowledge (potrditev zakupa). Pojmi: scope, lease, izključitve, rezervacije (MAC), opcije. Čez usmerjevalnik relay; redundanca failover; zaščita pred rogue DHCP s snoopingom. 169.254.x.x = DHCP ni uspel." },
    { q: "Opiši vlogo directory storitev (npr. Active Directory ali LDAP).",
      a: "Centralna baza identitet: uporabniki, skupine, računalniki, politike. Omogoča centralno avtentikacijo (Kerberos) in avtorizacijo, SSO, upravljanje pravic prek skupin (AGDLP) in nastavitev prek GPO (LSDOU). AD temelji na LDAP + Kerberos + DNS; pojmi: domena, DC (vsaj 2), gozd, OU, replikacija. Brez imenika vsak računalnik svoja baza računov." },
    { q: "Kaj je datotečni strežnik in katere funkcije zagotavlja?",
      a: "Strežnik za centralno hrambo in deljenje datotek (SMB/Samba, NFS). Funkcije: deljene mape, nadzor dostopa (share + NTFS pravice, efektivno zmaga strožja), kvote, senčne kopije/prejšnje različice, ABE, revizija dostopa, varnostno kopiranje, šifriranje, preslikava pogonov." },
    { q: "Kaj je web strežnik in katere protokole uporablja?",
      a: "Sprejema zahteve odjemalcev in vrača spletne vsebine (statične ali iz aplikacije); lahko je reverse proxy in gosti več strani (virtual hosts). Protokola: <b>HTTP</b> (80) in <b>HTTPS</b> (443, HTTP prek TLS); pod njima TCP/IP, za ime DNS. Primeri: Apache, Nginx, IIS. Statusne kode: 200, 301, 403, 404, 500, 502." },
    { q: "Zakaj odjemalci v domeni ne smejo uporabljati javnega DNS (8.8.8.8)?",
      a: "Javni DNS ne pozna notranjih zapisov (SRV za domenske krmilnike) → odjemalec ne najde DC, prijava in GPO ne delujeta. Uporabljajo notranji DNS, ki zunanja imena razrešuje prek posredovalnikov." },
    { q: "Deljenje: Branje, NTFS: Spreminjanje. Kaj lahko uporabnik naredi prek omrežja?",
      a: "Samo <b>bere</b> – prek omrežja velja presek obeh pravic, zmaga strožja. Lokalno na strežniku bi imel Spreminjanje." }
  ],
  mcq: [
    { q: "Kateri DNS zapis preslika ime v IPv4 naslov?", o: ["A", "AAAA", "PTR", "MX"], c: 0, e: "A = IPv4, AAAA = IPv6, PTR = obratno, MX = pošta." },
    { q: "Kateri DNS zapis določa poštni strežnik domene?", o: ["MX", "CNAME", "SRV", "NS"], c: 0, e: "MX (mail exchanger) s prioriteto." },
    { q: "S katerimi zapisi odjemalci v AD najdejo domenski krmilnik?", o: ["SRV", "TXT", "PTR", "CNAME"], c: 0, e: "_ldap._tcp.ad.podjetje.si → dc1:389 – zapisi SRV." },
    { q: "Kateri zapis preslika IP naslov v ime?", o: ["PTR", "A", "SOA", "MX"], c: 0, e: "PTR v obratni coni." },
    { q: "Zakaj sprememba DNS zapisa ni vidna takoj?", o: ["Zaradi TTL in predpomnjenja", "Ker DNS deluje samo ponoči", "Ker mora DHCP podaljšati zakup", "Ker je treba ponovno zagnati strežnik"], c: 0, e: "Resolverji odgovor hranijo za čas TTL." },
    { q: "Kateri je pravilni vrstni red sporočil DHCP?", o: ["Discover, Offer, Request, Acknowledge", "Request, Offer, Discover, Acknowledge", "Offer, Discover, Acknowledge, Request", "Discover, Request, Offer, Acknowledge"], c: 0, e: "DORA." },
    { q: "Odjemalec ima naslov 169.254.12.7. Kaj to pomeni?", o: ["DHCP ni uspel (APIPA)", "DNS ne deluje", "Odjemalec je v DMZ", "Vse deluje pravilno"], c: 0, e: "APIPA – samododeljen naslov, ker DHCP strežnik ni odgovoril." },
    { q: "Kaj je DHCP rezervacija?", o: ["Vedno isti IP za določen MAC naslov", "Naslovi, ki jih DHCP nikoli ne dodeli", "Čas zakupa", "Rezervni DHCP strežnik"], c: 0, e: "Izključitev = ne dodeli; rezervacija = vedno isti IP za MAC." },
    { q: "Kako DHCP deluje čez usmerjevalnik v drugo podomrežje?", o: ["Prek DHCP relay (ip helper)", "Broadcast gre samodejno čez", "Ne more nikoli", "Prek DNS posredovalnika"], c: 0, e: "Broadcast ne gre čez usmerjevalnik – potreben je relay agent." },
    { q: "Kaj ščiti pred nepooblaščenim (rogue) DHCP strežnikom?", o: ["DHCP snooping in avtorizacija v AD", "Daljši lease time", "Zapis MX", "RAID 1"], c: 0, e: "Snooping na stikalih dovoli DHCP odgovore samo z zaupanja vrednih vrat." },
    { q: "Kaj pomeni AGDLP?", o: ["Accounts → Global → Domain Local → Permissions", "Admins → Groups → Domain → Local Policy", "Accounts → GPO → Domain → LDAP → Permissions", "Active Group Directory Local Protocol"], c: 0, e: "Uporabnike v globalne skupine, te v domenske lokalne, ki imajo pravice." },
    { q: "GPO na domeni nastavi ozadje A, GPO na OU Prodaja ozadje B. Kaj velja za prodajalca?", o: ["B", "A", "Nobeno", "Naključno"], c: 0, e: "LSDOU: OU se uveljavi zadnji in zmaga." },
    { q: "Zakaj prijava v domeno ne uspe, če ura odjemalca zaostaja 10 minut?", o: ["Kerberos zahteva usklajen čas (privzeto ≤ 5 min)", "DHCP zakup je potekel", "DNS TTL je prekratek", "LDAP ne podpira časovnih pasov"], c: 0, e: "Kerberos vstopnice so časovno omejene." },
    { q: "Na katerih temeljih je zgrajen Active Directory?", o: ["LDAP, Kerberos, DNS", "SMB, NFS, FTP", "HTTP, TLS, ACME", "DHCP, ARP, ICMP"], c: 0, e: "AD = imenik na osnovi LDAP, avtentikacija Kerberos, iskanje prek DNS." },
    { q: "Deljenje: Spreminjanje, NTFS: Branje. Kaj ima uporabnik prek omrežja?", o: ["Branje", "Spreminjanje", "Polni nadzor", "Nič"], c: 0, e: "Presek – zmaga strožja pravica." },
    { q: "Kateri protokol uporablja Linux za deljenje datotek z Windows odjemalci?", o: ["SMB (Samba)", "NFS", "FTP", "SNMP"], c: 0, e: "Samba implementira SMB na Linuxu." },
    { q: "Kaj pomeni statusna koda 502 pri aplikaciji za reverse proxyjem?", o: ["Aplikacija za posrednikom ne odgovarja", "Stran ne obstaja", "Uporabnik nima pravic", "Preusmeritev na HTTPS"], c: 0, e: "502 Bad Gateway – težava za proxyjem." },
    { q: "Kaj pomeni koda 403?", o: ["Ni pravic (prepovedano)", "Ni najdeno", "OK", "Napaka strežnika"], c: 0, e: "401 = ni prijave, 403 = ni pravic." },
    { q: "Ping na IP deluje, ping na ime ne. Kje je težava?", o: ["DNS", "DHCP", "Fizična povezava", "Požarni zid na stikalu"], c: 0, e: "Povezava je, razreševanje imen ne." },
    { q: "Kateri spletni strežnik je znan predvsem kot močan reverse proxy?", o: ["Nginx", "IIS", "Samba", "BIND"], c: 0, e: "Apache – ekosistem, Nginx – reverse proxy, IIS – Windows." }
  ],
  cards: [
    ["DNS", "Prevaja imena v IP; porazdeljen, hierarhičen (koren → TLD → domena); vrata 53"],
    ["Rekurzivna vs. iterativna poizvedba", "Odjemalec rekurzivno vpraša resolver; resolver iterativno sprašuje koren, TLD, avtoritativni"],
    ["TTL", "Koliko časa se DNS odgovor hrani v predpomnilniku"],
    ["A / AAAA / CNAME", "ime→IPv4 / ime→IPv6 / vzdevek"],
    ["MX / PTR / NS / SOA", "pošta / IP→ime / strežniki cone / podatki o coni"],
    ["SRV", "Iskanje storitev; AD odjemalci z njimi najdejo DC"],
    ["Forwarder", "Notranji DNS posreduje poizvedbe za zunanja imena"],
    ["DHCP – DORA", "Discover → Offer → Request → Acknowledge (UDP 67/68)"],
    ["DHCP scope / lease", "Obseg naslovov / čas zakupa"],
    ["DHCP rezervacija vs. izključitev", "Isti IP za MAC / naslovi, ki jih ne dodeli"],
    ["APIPA 169.254.x.x", "DHCP ni uspel"],
    ["DHCP relay", "Posreduje broadcast čez usmerjevalnik (ip helper)"],
    ["Imeniška storitev", "Centralna baza identitet (uporabniki, skupine, računalniki, politike); AD = LDAP + Kerberos + DNS"],
    ["Domenski krmilnik (DC)", "Hrani kopijo AD in preverja prijave; vsaj 2"],
    ["OU", "Organizacijska enota – organizacija, delegacija, GPO"],
    ["AGDLP", "Accounts → Global → Domain Local → Permissions"],
    ["LSDOU", "Vrstni red GPO: Lokalno, Site, Domena, OU – zadnji zmaga"],
    ["Kerberos", "Prijava z vstopnicami (TGT), geslo ne potuje; zahteva usklajen čas"],
    ["Efektivne pravice share + NTFS", "Presek – zmaga strožja; lokalno velja samo NTFS"],
    ["Funkcije datotečnega strežnika", "Shares, pravice, kvote, senčne kopije, ABE, revizija, backup"],
    ["Protokoli spletnega strežnika", "HTTP 80, HTTPS 443 (HTTP + TLS)"],
    ["Reverse proxy", "En javni naslov/certifikat, več aplikacij v ozadju (Nginx)"],
    ["HTTP 301 / 404 / 500 / 502", "preusmeritev / ni najdeno / napaka aplikacije / backend ne odgovarja"]
  ]
});

/* ============================================================
   5. STREŽNIŠKI OS IN IDENTITETE (dodatno – P2)
   ============================================================ */
CH.push({
  id: "os",
  title: "Strežniški OS, upravljanje in identitete",
  icon: "🐧",
  extra: true,
  read: `
<div class="tip">To poglavje ni direktno med izpitnimi vprašanji, a je v predavanjih (P2) in pomaga pri vprašanjih o least privilege, logiranju, AD in varnosti.</div>
<h3>Namizni ali strežniški OS?</h3>
<table>
<tr><th>Namizni OS</th><th>Strežniški OS</th></tr>
<tr><td>en uporabnik pred zaslonom</td><td>storitve za mnogo odjemalcev</td></tr>
<tr><td>GUI obvezen</td><td>lahko brez GUI</td></tr>
<tr><td>Windows 11: največ 20 sočasnih dohodnih povezav</td><td>vloge: AD, DNS, DHCP, Hyper-V …</td></tr>
<tr><td>pogoste funkcijske posodobitve</td><td>dolga podpora (5 + 5 let), stabilnost</td></tr>
</table>

<h3>Windows Server</h3>
<ul>
  <li><b>Standard</b> – fizični ali rahlo virtualizirani; <b>2 VM</b> na licenco (licence se seštevajo).</li>
  <li><b>Datacenter</b> – gostitelji z veliko VM; <b>neomejeno</b> VM.</li>
  <li><b>Essentials</b> – do 25 uporabnikov / 50 naprav.</li>
  <li>Licenciranje po jedrih (min. 8/CPU, 16/strežnik) + <b>CAL</b> (na uporabnika ali napravo). Aktualna: Windows Server 2025.</li>
  <li><b>Server Core</b>: brez GUI, manjša površina napada, manj posodobitev, manj virov; upravljanje na daljavo (PowerShell, WAC, RSAT). Izbira je dokončna.</li>
</ul>

<h3>Linux za strežnike</h3>
<p>Ubuntu Server LTS (5 let podpore), Debian, RHEL (naročnina), Rocky/AlmaLinux (združljiva z RHEL), SUSE, Alpine (osnova kontejnerjev).</p>

<h3>Pred namestitvijo in prve nastavitve</h3>
<ul>
  <li>Ime po konvenciji (DC1, SRV-WEB1), <b>statični IP</b> (strežnik mora biti vedno na istem naslovu – DNS zapisi, odjemalci, požarni zid), ločen sistemski in podatkovni disk, dokumentacija.</li>
  <li>Windows: <code>Rename-Computer</code>, <code>New-NetIPAddress</code>, <code>Install-WindowsFeature</code>. Linux: <code>hostnamectl</code>, Netplan (YAML), <code>apt update && apt full-upgrade</code>.</li>
</ul>

<h3>Upravljanje in oddaljeni dostop</h3>
<table>
<tr><th>Opravilo</th><th>PowerShell</th><th>Linux</th></tr>
<tr><td>storitve</td><td>Get-Service</td><td>systemctl list-units --type=service</td></tr>
<tr><td>dnevniki</td><td>Get-WinEvent</td><td>journalctl -n 20</td></tr>
<tr><td>IP</td><td>Get-NetIPConfiguration</td><td>ip a</td></tr>
<tr><td>poslušajoča vrata</td><td>Get-NetTCPConnection -State Listen</td><td>ss -tulpn</td></tr>
<tr><td>disk</td><td>Get-Volume</td><td>df -h</td></tr>
</table>
<table>
<tr><th>Protokol</th><th>Vrata</th><th>Varno</th></tr>
<tr><td>SSH</td><td>22</td><td>ključi, brez root prijave, brez gesel</td></tr>
<tr><td>RDP</td><td>3389</td><td>samo prek VPN / RD Gateway, NLA, MFA – nikoli direktno v internet</td></tr>
<tr><td>WinRM</td><td>5985/5986</td><td>samo iz upravljalskega omrežja</td></tr>
</table>
<p>SSH s ključi: <code>ssh-keygen -t ed25519</code> → <code>ssh-copy-id</code> → preizkus → v <code>sshd_config</code>: <code>PasswordAuthentication no</code>, <code>PermitRootLogin no</code>.</p>

<h3>Utrjevanje (hardening)</h3>
<ul>
  <li>minimalna namestitev, takojšnje in redne posodobitve,</li>
  <li>požarni zid: privzeto zavrni, dovoli samo potrebno (<code>ufw default deny incoming</code>),</li>
  <li>brez privzetih gesel, ločen skrbniški račun,</li>
  <li>centralno beleženje; izhodišča CIS Benchmarks, Microsoft Security Baselines.</li>
</ul>

<h3>Identitete in pravice</h3>
<ul>
  <li><b>Avtentikacija</b> = kdo si; <b>avtorizacija</b> = kaj smeš.</li>
  <li>Dejavniki: nekaj, kar <b>veš</b> (geslo), <b>imaš</b> (telefon, ključ), <b>si</b> (prstni odtis). <b>MFA</b> = dva <i>različna</i> dejavnika (geslo + PIN ni MFA).</li>
  <li>Linux: <code>/etc/passwd</code>, <code>/etc/shadow</code>, <code>/etc/group</code>; <code>useradd</code>, <code>usermod -aG</code> (brez -a odstrani iz drugih skupin!). UID 0 = root.</li>
  <li>Pravice <b>rwx</b>: r=4, w=2, x=1. <b>750</b> = lastnik rwx, skupina r-x, ostali nič.</li>
  <li><b>sudo</b> namesto root – vsak ukaz se beleži; skupina sudo (Ubuntu) / wheel (RHEL); urejanje z <code>visudo</code>.</li>
  <li>Windows lokalni računi (SAM) – 50 PC = 50 baz → rešitev Active Directory.</li>
  <li>Varnost AD: ločeni skrbniški računi, <b>Windows LAPS</b> (različno, samodejno menjano geslo lokalnega skrbnika na vsakem PC), malo Domain Admins, Protected Users, vsaj dva DC, System State backup.</li>
</ul>
`,
  exam: [
    { q: "Zakaj na strežnik ne namestimo namiznega OS (npr. Windows 11)?",
      a: "Namizni OS je za enega uporabnika (Win 11 največ 20 sočasnih dohodnih povezav), zahteva GUI, ima pogoste funkcijske posodobitve. Strežniški OS streže mnogo odjemalcem, ima vloge (AD, DNS, DHCP, Hyper-V), lahko teče brez GUI in ima dolgo podporo (5+5 let)." },
    { q: "Kaj pridobimo in kaj izgubimo s Server Core?",
      a: "Pridobimo: manjšo površino napada, manj posodobitev, manj RAM/diska. Izgubimo: grafični vmesnik – upravljamo s PowerShell, sconfig, WAC, RSAT; nekateri programi z GUI ne delujejo; preklop po namestitvi ni mogoč." },
    { q: "Kakšne pravice predstavlja zapis 750?",
      a: "Lastnik 7 = rwx (branje, pisanje, izvajanje), skupina 5 = r-x (branje, izvajanje), ostali 0 = nič." },
    { q: "Kako omogočite varen oddaljeni dostop do Windows strežnika prek RDP?",
      a: "RDP nikoli neposredno v internet; dostop prek VPN ali RD Gateway z MFA, NLA, požarni zid dovoli 3389 samo iz upravljalskega omrežja, zaklep računa po neuspešnih poskusih, ločeni skrbniški računi, spremljanje dogodka 4625." },
    { q: "Kaj rešuje Windows LAPS?",
      a: "Na vsakem računalniku nastavi drugačno, samodejno menjano geslo lokalnega skrbnika in ga shrani v AD. Prepreči, da bi napadalec z enim ukradenim geslom lokalnega skrbnika dostopal do vseh računalnikov (lateralno gibanje)." }
  ],
  mcq: [
    { q: "Katero izdajo Windows Server izberete za gostitelja z 10 VM z Windows Server?", o: ["Datacenter", "Standard", "Essentials", "Windows 11 Pro"], c: 0, e: "Datacenter omogoča neomejeno VM; Standard le 2 na licenco." },
    { q: "Koliko VM z Windows Server pokrije ena licenca Standard?", o: ["2", "1", "Neomejeno", "10"], c: 0, e: "Standard = 2 VM na licenco (licence se seštevajo)." },
    { q: "Kaj je značilno za Server Core?", o: ["Ni GUI, manjša površina napada", "Ima poln GUI", "Je brezplačen", "Deluje samo v oblaku"], c: 0, e: "Server Core – samo konzola in sconfig." },
    { q: "S katerim ukazom na Linuxu vidite, katere storitve poslušajo na katerih vratih?", o: ["ss -tulpn", "df -h", "ip a", "journalctl -f"], c: 0, e: "ss -tulpn (tcp, udp, listening, procesi, številke)." },
    { q: "Kaj nastavite v sshd_config, ko prijava s ključi deluje?", o: ["PasswordAuthentication no", "PermitRootLogin yes", "Port 3389", "UsePAM no"], c: 0, e: "Izklopimo gesla in prijavo root." },
    { q: "Kaj pomeni chmod 750?", o: ["rwx r-x ---", "rwx rwx r-x", "rw- r-- ---", "r-x r-x r-x"], c: 0, e: "7=rwx, 5=r-x, 0=---." },
    { q: "Kateri par je pravi MFA?", o: ["Geslo + koda iz telefona", "Geslo + PIN", "PIN + varnostno vprašanje", "Dve gesli"], c: 0, e: "MFA zahteva dva RAZLIČNA dejavnika (veš + imaš)." },
    { q: "Kaj naredi 'usermod -G finance ana' BREZ -a?", o: ["Ano odstrani iz drugih dodatnih skupin", "Doda Ano v finance in obdrži ostale", "Izbriše uporabnika", "Ustvari skupino"], c: 0, e: "-aG doda; samo -G zamenja seznam skupin." },
    { q: "Na katerih vratih deluje RDP?", o: ["3389", "22", "5985", "443"], c: 0, e: "RDP 3389, SSH 22, WinRM 5985/5986." },
    { q: "Zakaj ima strežnik statični IP?", o: ["Odjemalci, DNS zapisi in pravila ga morajo vedno najti na istem naslovu", "Ker DHCP na strežnikih ne deluje", "Zaradi licence", "Ker je hitrejši"], c: 0, e: "Dinamičen naslov bi pokvaril DNS zapise in pravila požarnega zidu." },
    { q: "Kaj je Windows LAPS?", o: ["Različno, samodejno menjano geslo lokalnega skrbnika na vsakem PC", "Protokol za oddaljen dostop", "Vrsta GPO", "Licenčni model"], c: 0, e: "LAPS prepreči ponovno uporabo istega lokalnega gesla." }
  ],
  cards: [
    ["Windows Server Standard vs. Datacenter", "2 VM na licenco vs. neomejeno VM"],
    ["CAL", "Client Access License – na uporabnika ali napravo"],
    ["Server Core", "Brez GUI; manjša površina napada; upravljanje na daljavo"],
    ["Avtentikacija vs. avtorizacija", "Kdo si vs. kaj smeš"],
    ["MFA", "Dva različna dejavnika: veš / imaš / si"],
    ["rwx vrednosti", "r=4, w=2, x=1"],
    ["chmod 750", "lastnik rwx, skupina r-x, ostali ---"],
    ["sudo", "Skrbniška opravila brez dela kot root; vsak ukaz zabeležen"],
    ["SSH varno", "Ključi (ed25519), PasswordAuthentication no, PermitRootLogin no"],
    ["RDP varno", "Samo prek VPN/RD Gateway, NLA, MFA; nikoli direktno v internet"],
    ["Hardening", "Minimalna namestitev, posodobitve, požarni zid deny-by-default, brez privzetih gesel, beleženje"],
    ["Windows LAPS", "Edinstveno, samodejno menjano geslo lokalnega skrbnika"],
    ["ss -tulpn", "Linux: poslušajoča vrata in procesi"]
  ]
});
