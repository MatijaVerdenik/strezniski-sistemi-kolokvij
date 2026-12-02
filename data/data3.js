window.CH = window.CH || [];

/* ============================================================
   6. VIRTUALIZACIJA
   ============================================================ */
CH.push({
  id: "virtualizacija",
  title: "Virtualizacija",
  icon: "🧱",
  read: `
<h3>Kaj je virtualizacija?</h3>
<p><b>Virtualizacija</b> je <b>abstrakcija strojne opreme</b>: na enem fizičnem računalniku (gostitelju) teče več med seboj izoliranih <b>navideznih strojev (VM)</b>, vsak s svojim navideznim CPU, RAM, diskom in mrežo ter svojim OS.</p>
<p><b>Zakaj v podatkovnih centrih:</b> fizični strežniki so bili prej večinoma slabo izkoriščeni (»ena aplikacija = en strežnik«, 5–15 % obremenitve). Z virtualizacijo bolje izkoristimo strojno opremo, prihranimo prostor, elektriko in hlajenje ter dobimo prožnost upravljanja.</p>

<h3>Prednosti v primerjavi s fizičnimi strežniki</h3>
<ul>
  <li><b>Konsolidacija</b> – več strežnikov na manj strojne opreme → manj stroškov (HW, elektrika, hlajenje, prostor v racku).</li>
  <li><b>Hitrejše postavitve</b> – predloge, kloni; nov strežnik v minutah, ne v tednih.</li>
  <li><b>Posnetki (snapshots)</b> – hitra vrnitev pred spremembo.</li>
  <li><b>Izolacija</b> – izpad ali okužba enega VM ne vpliva na druge.</li>
  <li><b>Visoka razpoložljivost</b> – selitev v živo (live migration), HA v gruči: ob okvari gostitelja se VM zaženejo drugje.</li>
  <li><b>Neodvisnost od strojne opreme</b> – VM lahko premaknemo na drug gostitelj; lažja menjava HW.</li>
  <li><b>Lažje varnostno kopiranje in obnova</b> celotnega VM.</li>
  <li><b>Testna okolja</b> – testiramo brez dodatne opreme; različni OS na istem gostitelju.</li>
  <li><b>Upravljanje virov</b> – dinamično dodajanje CPU, RAM, diska.</li>
</ul>
<p><b>Slabosti/tveganja:</b> gostitelj postane skupna točka odpovedi (potreba po HA in vsaj 2 gostiteljih), zmogljivostna režija, licenciranje, kompleksnost, vendor lock-in.</p>

<h3>Hipervizor</h3>
<p><b>Hipervizor</b> (VMM – virtual machine monitor) je programska plast, ki <b>ustvarja in poganja VM</b>, jim <b>dodeljuje in deli fizične vire</b> (CPU – časovno deljenje, RAM, disk, mreža) in skrbi za njihovo <b>izolacijo</b>.</p>
<table>
<tr><th></th><th>Tip 1 (bare-metal)</th><th>Tip 2 (gostujoči / hosted)</th></tr>
<tr><td>Teče</td><td>neposredno na strojni opremi</td><td>kot aplikacija na gostiteljskem OS</td></tr>
<tr><td>Zmogljivost</td><td>visoka, manj režije</td><td>nižja</td></tr>
<tr><td>Uporaba</td><td>podatkovni centri, produkcija</td><td>namizje, učenje, testiranje</td></tr>
<tr><td>Primeri</td><td>VMware ESXi, Microsoft Hyper-V, Proxmox VE (KVM), XCP-ng</td><td>VirtualBox, VMware Workstation, Parallels</td></tr>
</table>
<p>Strojne zahteve: <b>Intel VT-x / AMD-V</b> (vklop v BIOS/UEFI), SLAT (EPT/RVI), IOMMU za passthrough, dovolj RAM (prvi omejujoči vir), hitra shramba (SSD/NVMe).</p>

<h3>Host sistem vs. virtualni stroj</h3>
<table>
<tr><th>Gostitelj (host)</th><th>Navidezni stroj (VM, guest)</th></tr>
<tr><td>fizični računalnik s hipervizorjem</td><td>programsko emuliran računalnik</td></tr>
<tr><td>ima resnično strojno opremo</td><td>ima navidezni CPU (vCPU), RAM, disk (datoteka), NIC</td></tr>
<tr><td>deli vire med VM</td><td>uporablja dodeljene vire</td></tr>
<tr><td>njegov izpad ustavi <b>vse</b> VM na njem</td><td>izpad enega VM ne vpliva na druge</td></tr>
<tr><td>teče hipervizor (in pri tipu 2 gostiteljski OS)</td><td>teče gostujoči OS (lahko drugačen od gostitelja)</td></tr>
</table>

<h3>Konsolidacija strežnikov</h3>
<p><b>Konsolidacija</b> = združevanje več slabo izkoriščenih fizičnih strežnikov v VM na manjšem številu zmogljivih gostiteljev.</p>
<p><b>Koristi:</b> manj strojne opreme, nižji stroški elektrike, hlajenja in prostora, boljša izkoriščenost (npr. z 10 % na 60–70 %), centralno upravljanje, lažje varnostno kopiranje, hitrejše postavitve, HA. <b>Pozor:</b> več VM na enem gostitelju → gostitelj je skupna točka – potrebujemo N+1.</p>
<div class="tip"><b>Primer izračuna:</b> 4× splet (2 jedri, 8 GB) + 2× datoteke (1, 8 GB) + baza (4, 32 GB) + DC (1, 4 GB) = <b>15 jeder, 84 GB RAM</b>. Gostitelj 16 jeder / 128 GB → zadostuje 1, z rezervo <b>N+1 = 2 gostitelja</b>; za rast ostane 128 − 84 = <b>44 GB RAM</b>.</div>

<h3>Navidezni viri in pasti</h3>
<ul>
  <li><b>vCPU</b> – časovno deljenje jeder; overcommit pogosto 3:1–5:1; preveč vCPU na VM poslabša odzivnost.</li>
  <li><b>RAM</b> – overcommit previdno ali nič; če VM potrebujejo več kot ima gostitelj (npr. 140 GB na 128 GB) → ballooning, izmenjevanje na disk → velika upočasnitev ali zrušitev.</li>
  <li><b>Disk thick</b> (ves prostor takoj) vs. <b>thin</b> (zasede, kar je zapisano – nevaren, ko vsota dodeljenega presega fizični prostor in se zapolni). Formati: qcow2 (KVM), VMDK (VMware), VHDX (Hyper-V).</li>
  <li><b>Omrežja</b>: most (bridge – VM v istem omrežju kot gostitelj), NAT, notranje/izolirano, VLAN, navidezni usmerjevalnik (pfSense/OPNsense).</li>
</ul>

<h3>Upravljanje VM</h3>
<ul>
  <li><b>Predloge in kloni</b> – vsak klon mora biti edinstven (ime, IP, SID, SSH ključi): Windows <b>sysprep</b>, Linux <b>cloud-init</b>.</li>
  <li><b>Posnetek ≠ varnostna kopija</b> – snapshot je na isti shrambi; odpove shramba = izgubljen tudi posnetek; dolgo hranjeni posnetki upočasnijo VM.</li>
  <li><b>Gruča</b> + deljena shramba (Ceph, iSCSI, NFS) → selitev v živo in HA. <b>Kvorum</b>: gruča deluje, ko je dosegljiva večina vozlišč → najmanj 3 vozlišča (prepreči split-brain).</li>
  <li><b>Kdaj ne virtualizirati:</b> posebna strojna oprema (ključki), licence vezane na HW, ekstremne zahteve po zmogljivosti, en sam gostitelj brez HA za kritične storitve.</li>
</ul>
<div class="case"><b>VMware po prevzemu (Broadcom, 2023):</b> ukinjene trajne licence, naročnine v paketih, višji stroški → nauk: <b>vendor lock-in</b> je poslovno tveganje; prenosljivost, odprti formati, načrt izstopa; Proxmox in XCP-ng kot alternativa.</div>
`,
  exam: [
    { q: "Kaj je virtualizacija in zakaj se uporablja v podatkovnih centrih?",
      a: "Abstrakcija strojne opreme – na enem fizičnem gostitelju teče več izoliranih VM z navideznim CPU, RAM, diskom in mrežo. V podatkovnih centrih zaradi slabe izkoriščenosti fizičnih strežnikov (ena aplikacija = en strežnik): konsolidacija, manj stroškov (HW, elektrika, hlajenje, prostor), hitre postavitve, HA, lažje upravljanje in testiranje." },
    { q: "Opiši prednosti virtualizacije v primerjavi s fizičnimi strežniki.",
      a: "Konsolidacija in nižji stroški; hitre postavitve (predloge, kloni); posnetki; izolacija; HA in selitev v živo; neodvisnost od strojne opreme; lažje varnostno kopiranje celotnih VM; testna okolja; dinamično dodeljevanje virov; različni OS na istem HW. (Slabost: gostitelj je skupna točka – potreba po HA.)" },
    { q: "Kaj je hipervizor in kakšna je njegova vloga?",
      a: "Programska plast, ki ustvarja in poganja VM, jim dodeljuje in deli fizične vire (CPU, RAM, disk, mreža) ter skrbi za izolacijo. Tip 1 (bare-metal) teče neposredno na HW: ESXi, Hyper-V, Proxmox/KVM. Tip 2 teče kot aplikacija na OS: VirtualBox, VMware Workstation." },
    { q: "Pojasni razliko med host sistemom in virtualnim strojem.",
      a: "<b>Host</b> je fizični računalnik s hipervizorjem in resnično strojno opremo, ki jo deli med VM; njegov izpad ustavi vse VM. <b>VM</b> je programsko ustvarjen računalnik z navideznimi viri (vCPU, vRAM, disk kot datoteka, vNIC) in lastnim gostujočim OS, izoliran od drugih VM." },
    { q: "Kaj pomeni konsolidacija strežnikov in kakšne koristi prinaša?",
      a: "Združevanje več slabo izkoriščenih fizičnih strežnikov kot VM na manj zmogljivih gostiteljev. Koristi: manj HW, nižji stroški elektrike/hlajenja/prostora, višja izkoriščenost, centralno upravljanje, lažji backup in HA. Paziti na N+1 (gostitelj je skupna točka)." },
    { q: "Zakaj posnetek VM ni varnostna kopija?",
      a: "Posnetek je na isti shrambi kot VM in je odvisen od nje – ob okvari shrambe ali gostitelja izgubimo tudi posnetek. Je za hitro vrnitev pred spremembo. Varnostna kopija je neodvisna kopija na drugi shrambi/lokaciji po pravilu 3-2-1." }
  ],
  mcq: [
    { q: "Kateri hipervizor je tipa 2?", o: ["VirtualBox", "VMware ESXi", "Hyper-V", "Proxmox VE"], c: 0, e: "Tip 2 teče na gostiteljskem OS: VirtualBox, VMware Workstation, Parallels." },
    { q: "Kaj je značilno za hipervizor tipa 1?", o: ["Teče neposredno na strojni opremi", "Teče kot aplikacija v Windows", "Ne potrebuje CPU razširitev", "Uporablja se samo za učenje"], c: 0, e: "Bare-metal: ESXi, Hyper-V, Proxmox (KVM), XCP-ng." },
    { q: "Kaj pomeni konsolidacija strežnikov?", o: ["Več strežnikov kot VM na manj fizičnih gostiteljih", "Združevanje dveh podjetij", "Zamenjava vseh diskov", "Prehod na kontejnerje"], c: 0, e: "Boljša izkoriščenost HW, manj stroškov." },
    { q: "Katera razširitev procesorja je potrebna za virtualizacijo?", o: ["Intel VT-x / AMD-V", "Hyper-Threading", "AVX-512", "Turbo Boost"], c: 0, e: "VT-x/AMD-V vklopimo v BIOS/UEFI." },
    { q: "Gostitelj ima 128 GB RAM, VM skupaj potrebujejo 140 GB. Kaj se zgodi?", o: ["Ballooning/izmenjevanje na disk – huda upočasnitev ali zrušitev", "Nič, hipervizor ustvari dodatni RAM", "VM samodejno preidejo v oblak", "Gostitelj doda CPU jedra"], c: 0, e: "RAM overcommit je nevaren – pomnilnik je prvi omejujoči vir." },
    { q: "Kdaj tanko (thin) dodeljevanje diskov postane nevarno?", o: ["Ko vsota dodeljenega preseže fizični prostor in se shramba zapolni", "Nikoli", "Ko je disk SSD", "Ko VM ugasnemo"], c: 0, e: "Thin varčuje prostor, a zahteva nadzor zasedenosti." },
    { q: "Zakaj gruča potrebuje najmanj 3 vozlišča?", o: ["Zaradi kvoruma – večina mora biti dosegljiva", "Zaradi licenc", "Ker ima RAID 5 3 diske", "Ker ima vsak VM 3 kopije"], c: 0, e: "Pri 2 vozliščih ob prekinitvi nobeno nima večine (split-brain)." },
    { q: "Kaj omogoča selitev VM v živo?", o: ["Premik delujočega VM na drug gostitelj brez izpada", "Kopiranje VM na USB", "Pretvorbo VM v kontejner", "Samodejno posodobitev OS"], c: 0, e: "Live migration zahteva deljeno shrambo in gručo." },
    { q: "Kateri format diska uporablja Hyper-V?", o: ["VHDX", "VMDK", "qcow2", "ISO"], c: 0, e: "VHDX – Hyper-V, VMDK – VMware, qcow2 – KVM/Proxmox." },
    { q: "Kaj moramo narediti z Windows VM pred pretvorbo v predlogo?", o: ["sysprep", "cloud-init", "chkdsk", "defrag"], c: 0, e: "sysprep zagotovi edinstven SID; na Linuxu cloud-init." },
    { q: "Kateri omrežni način postavi VM v isto omrežje kot gostitelja?", o: ["Most (bridge)", "NAT", "Izolirano", "Loopback"], c: 0, e: "Bridge – VM so kot fizični računalniki v omrežju (vmbr0 v Proxmox)." },
    { q: "Kaj je glavni nauk primera VMware/Broadcom?", o: ["Vezava na enega ponudnika je poslovno tveganje", "Virtualizacija je zastarela", "Odprtokodni hipervizorji ne delujejo", "Licence so vedno brezplačne"], c: 0, e: "Vendor lock-in – potrebna prenosljivost in načrt izstopa." },
    { q: "Kaj je slabost virtualizacije?", o: ["Gostitelj postane skupna točka odpovedi za vse VM", "VM ni mogoče kopirati", "Ni mogoče imeti različnih OS", "Postavitev traja dlje"], c: 0, e: "Zato HA, N+1, vsaj 2 gostitelja." }
  ],
  cards: [
    ["Virtualizacija", "Abstrakcija HW – več izoliranih VM na enem gostitelju"],
    ["Hipervizor", "Ustvarja in poganja VM, deli vire, zagotavlja izolacijo"],
    ["Hipervizor tip 1", "Bare-metal: ESXi, Hyper-V, Proxmox (KVM), XCP-ng"],
    ["Hipervizor tip 2", "Na gostiteljskem OS: VirtualBox, VMware Workstation, Parallels"],
    ["Host vs. VM", "Fizični stroj s hipervizorjem vs. navidezni stroj z lastnim OS in navideznimi viri"],
    ["Konsolidacija", "Več strežnikov kot VM na manj gostiteljev → manj stroškov, boljša izkoriščenost"],
    ["Thin vs. thick disk", "Zasede, kar je zapisano vs. ves prostor takoj"],
    ["Overcommit", "Dodelimo več virov, kot jih je; vCPU 3:1–5:1, RAM previdno"],
    ["Posnetek ≠ backup", "Snapshot je na isti shrambi; ob okvari izgubljen"],
    ["Kvorum", "Gruča deluje, ko je dosegljiva večina vozlišč → min. 3"],
    ["Selitev v živo", "Premik delujočega VM na drug gostitelj (deljena shramba)"],
    ["sysprep / cloud-init", "Edinstvenost klonov Windows / Linux"],
    ["Formati diskov", "qcow2 (KVM), VMDK (VMware), VHDX (Hyper-V)"],
    ["VT-x / AMD-V", "CPU razširitve za virtualizacijo"]
  ]
});

/* ============================================================
   7. KONTEJNERJI
   ============================================================ */
CH.push({
  id: "kontejnerji",
  title: "Kontejnerji",
  icon: "📦",
  read: `
<h3>Kaj so kontejnerji?</h3>
<p><b>Kontejner</b> je izoliran proces (ali skupina procesov), ki teče na <b>skupnem jedru gostiteljskega OS</b> in s seboj nosi aplikacijo z vsemi knjižnicami in odvisnostmi. Zažene se iz <b>slike (image)</b>.</p>
<p>Izolacija na Linuxu:</p>
<ul>
  <li><b>Imenski prostori (namespaces)</b> – <i>kaj proces vidi</i>: PID (svoje procese), NET (svoje omrežje in vrata), MNT (svoj datotečni sistem), USER (svoje uporabnike).</li>
  <li><b>Kontrolne skupine (cgroups)</b> – <i>koliko sme porabiti</i>: CPU, pomnilnik, V/I diska.</li>
</ul>

<h3>Kontejner vs. virtualni stroj</h3>
<table>
<tr><th>Lastnost</th><th>Navidezni stroj</th><th>Kontejner</th></tr>
<tr><td>Izolacija</td><td>strojna – zelo močna</td><td>na ravni jedra</td></tr>
<tr><td>OS</td><td>lasten celoten OS</td><td>skupno jedro gostitelja</td></tr>
<tr><td>Velikost</td><td>gigabajti</td><td>megabajti</td></tr>
<tr><td>Zagon</td><td>minute</td><td>sekunde</td></tr>
<tr><td>Plast</td><td>HW → hipervizor → gostujoči OS → knjižnice → aplikacija</td><td>HW → gostiteljski OS → Docker/containerd → knjižnice → aplikacija</td></tr>
<tr><td>Uporaba</td><td>celotni strežniki, različni OS (DC, datotečni)</td><td>aplikacije in storitve (splet, API, CMS)</td></tr>
<tr><td>Posodobitev</td><td>popravki v VM</td><td>nova slika, nov kontejner</td></tr>
</table>

<h3>Zakaj večja prenosljivost?</h3>
<ul>
  <li>Slika vsebuje <b>aplikacijo + vse odvisnosti</b> (knjižnice, izvajalno okolje, nastavitve) – ne zanaša se na to, kar je nameščeno na gostitelju.</li>
  <li>Isto sliko zaženemo na razvijalčevem prenosniku, testnem strežniku in v oblaku → konec »na mojem računalniku deluje«.</li>
  <li><b>Standard OCI</b> (2015) – slike delujejo v različnih izvajalnih okoljih (Docker, containerd, Podman, Kubernetes).</li>
  <li><b>Dockerfile</b> – okolje opisano kot koda, ponovljiva gradnja; registri (Docker Hub, GHCR, Harbor) za deljenje.</li>
  <li><b>»Build once, run anywhere«</b> (omejitev: ista arhitektura CPU in jedro – Linux kontejnerji potrebujejo Linux jedro).</li>
</ul>

<h3>Slika, sloji, Dockerfile</h3>
<p>Slika = sloji <b>samo za branje</b> (npr. alpine → nginx → naša stran). Vsak kontejner dobi tanek <b>zapisljiv sloj</b>, ki ob izbrisu kontejnerja <b>izgine</b>.</p>
<pre>FROM nginx:1.27-alpine
COPY ./spletna-stran/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK CMD wget -qO- http://localhost/ || exit 1

docker build -t intranet:1.0 .
docker run -d --name intranet -p 8080:80 intranet:1.0</pre>
<p><code>-p 8080:80</code> = vrata 8080 na gostitelju → vrata 80 v kontejnerju.</p>
<table>
<tr><th>Ukaz</th><th>Kaj naredi</th></tr>
<tr><td>docker pull</td><td>prenese sliko iz registra</td></tr>
<tr><td>docker run -d -p</td><td>zažene kontejner v ozadju</td></tr>
<tr><td>docker ps -a</td><td>seznam kontejnerjev</td></tr>
<tr><td>docker logs -f</td><td>dnevnik kontejnerja</td></tr>
<tr><td>docker exec -it web sh</td><td>lupina v kontejnerju</td></tr>
<tr><td>docker stop / rm</td><td>ustavi / izbriše</td></tr>
</table>

<h3>Podatki, omrežja, Compose</h3>
<ul>
  <li>Kontejner je začasen – podatke hranimo v <b>volumnih</b> (<code>-v podatki:/var/lib/mysql</code>, upravlja Docker) ali <b>vezanih mapah</b> (bind mount). Brez volumna se ob izbrisu kontejnerja izgubijo podatki baze.</li>
  <li>Kontejnerji v istem omrežju se najdejo <b>po imenu</b> (npr. »db«). Bazo ne objavljamo navzven. Pozor: objavljena vrata Docker <b>obidejo ufw</b>.</li>
  <li><b>Docker Compose</b> – celotna aplikacija (npr. WordPress + MariaDB) v eni YAML datoteki; <code>docker compose up -d</code>. Gesla v secrets, ne v YAML.</li>
</ul>

<h3>Varnostni izzivi kontejnerjev</h3>
<ul>
  <li><b>Skupno jedro</b> – šibkejša izolacija kot VM; ranljivost jedra ali »container escape« ogrozi gostitelja in vse kontejnerje.</li>
  <li><b>Nezaupanja vredne slike</b> – slika iz neznanega vira je tuja koda na našem strežniku (zlonamerna koda, kriptorudarji). Uporabljamo uradne slike, točno različico.</li>
  <li><b>Ranljive knjižnice v slikah</b> – zastarele slike (Log4Shell). Rešitev: skeniranje (Trivy, Docker Scout), <b>SBOM</b>.</li>
  <li><b>Oznaka »latest«</b> ni različica – ne vemo, kaj teče; v produkciji točna različica.</li>
  <li><b>Zagon kot root / --privileged</b> – ob vdoru večja škoda. Uporabimo <code>USER</code> v Dockerfilu.</li>
  <li><b>Skrivnosti</b> (gesla, ključi) v sliki, Gitu ali spremenljivkah okolja – nikoli; uporabimo secrets / shrambo ključev.</li>
  <li><b>Izpostavljena vrata</b> – Docker obide požarni zid (ufw); objavimo le potrebna.</li>
  <li><b>Brez omejitev virov</b> – en kontejner porabi vse (<code>--memory</code>, <code>--cpus</code>).</li>
  <li><b>Napačno posodabljanje</b> – ne <code>apt upgrade</code> v kontejnerju, ampak nova slika + nov kontejner.</li>
  <li>Veliko kratkoživih kontejnerjev → težji nadzor in beleženje.</li>
</ul>
<div class="case"><b>Log4Shell, dec. 2021 (CVE-2021-44228, CVSS 10):</b> en niz v dnevniku je omogočil izvajanje kode. Knjižnica Log4j je bila skrita v tisočih izdelkih in slikah – organizacije tedne niso vedele, kje jo imajo. Nauk: <b>SBOM</b> (seznam komponent), redno skeniranje; s kontejnerji je popravek hiter (nova slika, ponovna uvedba).</div>

<h3>Orkestracija – Kubernetes</h3>
<ul>
  <li><b>Gruča in vozlišča</b>; <b>Pod</b> – najmanjša enota (en ali več kontejnerjev); <b>Deployment</b> – želeno stanje (npr. 3 kopije); <b>Service</b> – stalen naslov; <b>Ingress</b> – dostop od zunaj; <b>ConfigMap/Secret</b>.</li>
</ul>
<h3>Zgodovina</h3>
<p>1979 chroot → 2000 FreeBSD jails → 2008 LXC → 2013 Docker → 2014 Kubernetes → 2015 OCI.</p>
`,
  exam: [
    { q: "Kaj so kontejnerji in kako se razlikujejo od virtualnih strojev?",
      a: "Kontejner je izoliran proces na skupnem jedru gostitelja, ki nosi aplikacijo z odvisnostmi; izolacija z imenskimi prostori (kaj vidi) in cgroups (koliko porabi). Razlike z VM: VM ima lasten celoten OS in strojno izolacijo prek hipervizorja (GB, zagon v minutah); kontejner deli jedro (MB, zagon v sekundah), šibkejša izolacija; VM za cele strežnike in različne OS, kontejner za aplikacije; posodobitev = nova slika." },
    { q: "Pojasni, zakaj kontejnerji omogočajo večjo prenosljivost aplikacij.",
      a: "Slika vsebuje aplikacijo z vsemi knjižnicami, izvajalnim okoljem in nastavitvami, zato ni odvisna od gostitelja. Ista slika deluje na prenosniku, strežniku in v oblaku (»build once, run anywhere«). Standard OCI, Dockerfile (okolje kot koda), registri za deljenje. Omejitev: isto jedro/arhitektura." },
    { q: "Katere varnostne izzive lahko prinese uporaba kontejnerjev?",
      a: "Skupno jedro (šibkejša izolacija, container escape); nezaupanja vredne slike; ranljive knjižnice v slikah (Log4Shell) → skeniranje (Trivy), SBOM; oznaka latest; zagon kot root/--privileged; skrivnosti v sliki ali Gitu; objavljena vrata obidejo požarni zid; brez omejitev virov; napačno posodabljanje (namesto nove slike)." },
    { q: "Kaj si delijo kontejnerji na istem gostitelju in kaj jih izolira?",
      a: "Delijo si jedro gostiteljskega OS (in sloje skupne slike). Izolirajo jih imenski prostori (PID, NET, MNT, USER – kaj vidijo) in cgroups (omejitve CPU, RAM, V/I)." },
    { q: "Kaj je SBOM in kako bi pomagal pri Log4Shell?",
      a: "Software Bill of Materials – seznam vseh komponent in knjižnic v programu/sliki. Pri Log4Shell bi organizacije takoj vedele, katere slike vsebujejo ranljiv Log4j, namesto da so iskale tedne." }
  ],
  mcq: [
    { q: "Kaj si delijo vsi kontejnerji na istem gostitelju?", o: ["Jedro gostiteljskega OS", "Isti IP in vrata", "Isti zapisljiv sloj", "Lasten celoten OS"], c: 0, e: "Kontejnerji delijo jedro; VM ima lasten OS." },
    { q: "Kaj določajo imenski prostori (namespaces)?", o: ["Kaj proces vidi", "Koliko CPU sme porabiti", "Katero sliko uporablja", "Vrstni red zagona"], c: 0, e: "Namespaces = kaj vidi; cgroups = koliko porabi." },
    { q: "Kaj določajo cgroups?", o: ["Koliko virov proces sme porabiti", "Katere procese vidi", "Ime kontejnerja", "Pravice v datotečnem sistemu"], c: 0, e: "CPU, pomnilnik, V/I diska." },
    { q: "Koliko časa tipično traja zagon kontejnerja v primerjavi z VM?", o: ["Sekunde vs. minute", "Minute vs. sekunde", "Ure vs. minute", "Enako"], c: 0, e: "Kontejner ne zaganja celega OS." },
    { q: "Kaj pomeni -p 8080:80?", o: ["Vrata 8080 gostitelja → vrata 80 kontejnerja", "Vrata 80 gostitelja → 8080 kontejnerja", "Omeji CPU na 80 %", "Zažene 80 kopij"], c: 0, e: "gostitelj:kontejner." },
    { q: "Kaj se zgodi s podatki baze, ko izbrišemo kontejner brez volumna?", o: ["Izgubijo se", "Ostanejo v sliki", "Samodejno se shranijo v oblak", "Prenesejo se v naslednji kontejner"], c: 0, e: "Zapisljiv sloj izgine z kontejnerjem." },
    { q: "Zakaj oznaka latest v produkciji ni dobra?", o: ["Ni točna različica – ne vemo, kaj teče, in se lahko spremeni", "Ker je počasnejša", "Ker ne deluje na Linuxu", "Ker je plačljiva"], c: 0, e: "Vedno točna različica (npr. nginx:1.27)." },
    { q: "Kako pravilno posodobimo aplikacijo v kontejnerju?", o: ["Zgradimo novo sliko in zaženemo nov kontejner", "apt upgrade znotraj kontejnerja", "Ponovno zaženemo gostitelja", "Spremenimo oznako v latest"], c: 0, e: "Kontejnerji so nespremenljivi – nova slika, nov kontejner." },
    { q: "Kaj je SBOM?", o: ["Seznam komponent v programu/sliki", "Vrsta posnetka VM", "Docker ukaz", "Protokol za oddaljen dostop"], c: 0, e: "Software Bill of Materials." },
    { q: "Katero orodje skenira slike za ranljivosti?", o: ["Trivy", "Netplan", "sysprep", "Zabbix"], c: 0, e: "Trivy, Docker Scout." },
    { q: "Katera trditev o kontejnerjih in požarnem zidu velja?", o: ["Objavljena vrata Docker obidejo ufw", "Docker samodejno zapre vsa vrata", "ufw vedno blokira Docker", "Kontejnerji nimajo omrežja"], c: 0, e: "Zato baze ne objavljamo navzven." },
    { q: "Kaj je najmanjša enota v Kubernetesu?", o: ["Pod", "Deployment", "Node", "Ingress"], c: 0, e: "Pod = en ali več kontejnerjev skupaj." },
    { q: "Katero leto je bil predstavljen Docker?", o: ["2013", "2008", "2001", "2017"], c: 0, e: "PyCon 2013." },
    { q: "Kaj je varnostna slabost kontejnerjev v primerjavi z VM?", o: ["Šibkejša izolacija zaradi skupnega jedra", "Večja poraba diska", "Počasnejši zagon", "Ne morejo uporabljati omrežja"], c: 0, e: "Ranljivost jedra lahko ogrozi vse kontejnerje." },
    { q: "Kje hranimo gesla za kontejnerje?", o: ["V secrets ali shrambi ključev", "V Dockerfilu", "V sliki", "V Git repozitoriju"], c: 0, e: "Nikoli v sliko ali Git." }
  ],
  cards: [
    ["Kontejner", "Izoliran proces na skupnem jedru gostitelja z aplikacijo in odvisnostmi"],
    ["Namespaces", "Kaj proces vidi: PID, NET, MNT, USER"],
    ["cgroups", "Koliko proces porabi: CPU, RAM, V/I"],
    ["VM vs. kontejner – velikost/zagon", "GB/minute vs. MB/sekunde"],
    ["Prenosljivost", "Slika vsebuje aplikacijo + vse odvisnosti → deluje povsod enako (OCI)"],
    ["Slika vs. kontejner", "Sloji samo za branje vs. zagnana instanca z zapisljivim slojem"],
    ["Dockerfile – FROM/COPY/EXPOSE", "Osnovna slika / kopiranje datotek / dokumentira vrata"],
    ["-p 8080:80", "Gostitelj 8080 → kontejner 80"],
    ["Volumen", "Trajna hramba podatkov, ki jo upravlja Docker"],
    ["Docker Compose", "Več storitev (npr. WordPress + baza) v eni YAML datoteki"],
    ["Varnost kontejnerjev", "Zaupanja vredne slike, točna različica, ne root, skeniranje, secrets, omejitve virov"],
    ["Log4Shell 2021", "CVE-2021-44228 v Log4j, CVSS 10; nauk: SBOM in skeniranje slik"],
    ["Kubernetes", "Orkestracija kontejnerjev: Pod, Deployment, Service, Ingress"],
    ["chroot → Docker", "1979 chroot, 2000 jails, 2008 LXC, 2013 Docker, 2014 K8s, 2015 OCI"]
  ]
});

/* ============================================================
   8. OBLAK
   ============================================================ */
CH.push({
  id: "oblak",
  title: "Računalništvo v oblaku",
  icon: "☁️",
  read: `
<h3>Kaj je računalništvo v oblaku?</h3>
<p><b>Računalništvo v oblaku</b> je zagotavljanje računalniških virov (strežniki, shramba, baze, omrežje, programska oprema) <b>kot storitve prek interneta, na zahtevo in s plačilom po porabi</b>. Ponudnik (AWS, Azure, Google Cloud) skrbi za fizično infrastrukturo.</p>
<p><b>Ključne lastnosti (NIST):</b></p>
<ul>
  <li><b>samopostrežba na zahtevo</b> – vire si ustvarimo sami, v minutah,</li>
  <li><b>dostop prek omrežja</b> od kjerkoli,</li>
  <li><b>združevanje virov</b> – deljena infrastruktura za več strank,</li>
  <li><b>hitra elastičnost</b> – vire povečamo ali zmanjšamo glede na obremenitev,</li>
  <li><b>merjena storitev</b> – plačamo, kar porabimo.</li>
</ul>
<p><b>Katere probleme rešuje:</b></p>
<ul>
  <li>visoki začetni stroški strojne opreme (<b>CapEx → OpEx</b>),</li>
  <li>počasno nabavljanje in postavitev (tedni → minute),</li>
  <li>slaba izkoriščenost in težko napovedovanje kapacitet (elastičnost ob konicah),</li>
  <li>skrb za podatkovni center (elektrika, hlajenje, fizična varnost, menjava HW),</li>
  <li>globalna dosegljivost, geografska redundanca in DR,</li>
  <li>dostop do naprednih storitev brez lastnega znanja (baze, AI, analitika).</li>
</ul>
<p>Modeli postavitve: <b>javni</b>, <b>zasebni</b>, <b>hibridni</b> (kombinacija on-prem in oblaka), multi-cloud.</p>

<h3>IaaS, PaaS, SaaS</h3>
<table>
<tr><th></th><th>IaaS</th><th>PaaS</th><th>SaaS</th></tr>
<tr><td>Kaj dobimo</td><td>infrastrukturo: VM, omrežje, shramba</td><td>platformo za izvajanje aplikacij</td><td>gotovo aplikacijo</td></tr>
<tr><td>Kdo skrbi za OS</td><td>stranka</td><td>ponudnik</td><td>ponudnik</td></tr>
<tr><td>Stranka upravlja</td><td>OS, izvajalno okolje, aplikacije, podatke</td><td>aplikacijo (kodo) in podatke</td><td>samo podatke in dostop (uporabnike)</td></tr>
<tr><td>Nadzor / prožnost</td><td>največ</td><td>srednje</td><td>najmanj</td></tr>
<tr><td>Primeri</td><td>Azure VM, AWS EC2</td><td>Azure App Service, Heroku, Google App Engine</td><td>Microsoft 365, Gmail, Salesforce</td></tr>
</table>
<div class="tip">Analogija s pico: <b>on-prem</b> = narediš doma iz vsega svojega; <b>IaaS</b> = najameš kuhinjo; <b>PaaS</b> = naročiš pico za domov (dostava); <b>SaaS</b> = ješ v piceriji.</div>

<h3>Deljena odgovornost (shared responsibility)</h3>
<table>
<tr><th>Plast</th><th>On-prem</th><th>IaaS</th><th>PaaS</th><th>SaaS</th></tr>
<tr><td>Podatki in dostop</td><td>S</td><td>S</td><td>S</td><td>S</td></tr>
<tr><td>Aplikacije</td><td>S</td><td>S</td><td>S</td><td>P</td></tr>
<tr><td>Izvajalno okolje</td><td>S</td><td>S</td><td>P</td><td>P</td></tr>
<tr><td>Operacijski sistem</td><td>S</td><td>S</td><td>P</td><td>P</td></tr>
<tr><td>Virtualizacija</td><td>S</td><td>P</td><td>P</td><td>P</td></tr>
<tr><td>Strežniki in omrežje</td><td>S</td><td>P</td><td>P</td><td>P</td></tr>
<tr><td>Podatkovni center</td><td>S</td><td>P</td><td>P</td><td>P</td></tr>
</table>
<p>S = stranka, P = ponudnik.</p>
<p><b>Koncept:</b> varnost in delovanje v oblaku si delita ponudnik in stranka. Ponudnik je odgovoren za <b>varnost oblaka</b> (fizični DC, strojna oprema, hipervizor, omrežje), stranka za <b>varnost v oblaku</b>. Čim višje gremo (IaaS → SaaS), tem več prevzame ponudnik – <b>podatki, uporabniki in dostop (identitete, MFA, pravice) pa so vedno odgovornost stranke</b>.</p>
<ul>
  <li>IaaS: stranka nameša popravke OS, nastavi požarni zid, varnostne kopije, aplikacije.</li>
  <li>SaaS (M365): stranka skrbi za uporabnike, MFA, pravice deljenja, klasifikacijo in (po potrebi) varnostno kopijo podatkov.</li>
  <li>Najpogostejši incidenti v oblaku so napake stranke: javno dostopen »bucket«, šibka gesla brez MFA, preširoke pravice.</li>
</ul>

<h3>On-premise vs. oblak</h3>
<table>
<tr><th></th><th>On-premise</th><th>Oblak</th></tr>
<tr><td>Stroški</td><td>visok začetni vložek (CapEx), predvidljivi pozneje</td><td>plačilo po porabi (OpEx); lahko drago pri stalni visoki porabi, odhodni promet</td></tr>
<tr><td>Nadzor</td><td>popoln nadzor nad HW, podatki in lokacijo</td><td>manj nadzora, odvisnost od ponudnika (lock-in)</td></tr>
<tr><td>Skalabilnost</td><td>omejena, nakup traja tedne</td><td>elastična, v minutah</td></tr>
<tr><td>Vzdrževanje</td><td>stranka: HW, elektrika, hlajenje, prostor, ljudje</td><td>ponudnik skrbi za infrastrukturo</td></tr>
<tr><td>Razpoložljivost</td><td>odvisna od lastne redundance</td><td>več regij in con, visoki SLA</td></tr>
<tr><td>Skladnost / podatki</td><td>podatki ostanejo v hiši (GDPR, zakonodaja)</td><td>treba preveriti lokacijo podatkov in pogodbe</td></tr>
<tr><td>Povezljivost</td><td>deluje tudi brez interneta</td><td>odvisnost od internetne povezave</td></tr>
<tr><td>Primerno za</td><td>stalne, predvidljive obremenitve, občutljive podatke, nizke zakasnitve</td><td>spremenljive obremenitve, hiter razvoj, start-upi, globalne storitve</td></tr>
</table>
`,
  exam: [
    { q: "Kaj pomeni računalništvo v oblaku in katere probleme rešuje?",
      a: "Zagotavljanje računalniških virov (strežniki, shramba, baze, aplikacije) kot storitve prek interneta, na zahtevo, s plačilom po porabi. Lastnosti: samopostrežba, dostop prek omrežja, združevanje virov, elastičnost, merjena storitev. Rešuje: visoke začetne stroške (CapEx→OpEx), počasno nabavo, slabo izkoriščenost in napovedovanje kapacitet, skrb za podatkovni center, globalno dosegljivost in DR." },
    { q: "Pojasni razliko med IaaS, PaaS in SaaS.",
      a: "<b>IaaS</b> – najem infrastrukture (VM, omrežje, shramba); stranka upravlja OS, izvajalno okolje, aplikacije, podatke (Azure VM, AWS EC2). <b>PaaS</b> – platforma za aplikacije; ponudnik skrbi za OS in runtime, stranka za kodo in podatke (Azure App Service). <b>SaaS</b> – gotova aplikacija; stranka le podatki in dostop (Microsoft 365, Gmail)." },
    { q: "Primerjaj on-premise infrastrukturo in infrastrukturo v oblaku.",
      a: "<b>On-prem</b>: + popoln nadzor, podatki v hiši, predvidljivi stroški pri stalni porabi, deluje brez interneta; − visok začetni vložek, sami skrbimo za HW, elektriko, hlajenje, počasna skalabilnost. <b>Oblak</b>: + plačilo po porabi, hitra elastičnost, ni skrbi za DC, globalna dosegljivost, visoki SLA; − odvisnost od ponudnika in interneta, lahko dražje dolgoročno, skladnost/lokacija podatkov." },
    { q: "Kaj pomeni koncept deljene odgovornosti v oblaku?",
      a: "Varnost in delovanje si delita ponudnik (varnost <i>oblaka</i>: DC, HW, omrežje, hipervizor) in stranka (varnost <i>v oblaku</i>). Pri IaaS stranka skrbi za OS, aplikacije, podatke; pri PaaS za aplikacijo in podatke; pri SaaS le za podatke in dostop. Podatki, identitete in dostop so vedno odgovornost stranke." },
    { q: "Za kaj je stranka odgovorna pri IaaS in za kaj pri SaaS?",
      a: "IaaS: OS (popravki), izvajalno okolje, aplikacije, podatke in dostop, požarni zid, varnostne kopije. SaaS: samo podatki in dostop – uporabniki, MFA, pravice, deljenje." }
  ],
  mcq: [
    { q: "Pri katerem modelu stranka sama skrbi za operacijski sistem?", o: ["IaaS", "PaaS", "SaaS", "Pri nobenem"], c: 0, e: "IaaS – dobimo VM, OS je naš." },
    { q: "Microsoft 365 je primer …", o: ["SaaS", "IaaS", "PaaS", "on-prem"], c: 0, e: "Gotova aplikacija – SaaS." },
    { q: "AWS EC2 in Azure VM sta primer …", o: ["IaaS", "SaaS", "PaaS", "FaaS"], c: 0, e: "Najem navideznih strojev = IaaS." },
    { q: "Azure App Service je primer …", o: ["PaaS", "IaaS", "SaaS", "on-prem"], c: 0, e: "Platforma za aplikacije – PaaS." },
    { q: "Za kaj je stranka odgovorna pri VSEH modelih oblaka?", o: ["Podatke in dostop", "Fizični podatkovni center", "Hipervizor", "Operacijski sistem"], c: 0, e: "Podatki, identitete in dostop ostanejo vedno pri stranki." },
    { q: "Kaj NI tipična lastnost oblaka?", o: ["Visok začetni nakup strojne opreme", "Samopostrežba na zahtevo", "Hitra elastičnost", "Plačilo po porabi"], c: 0, e: "Oblak pretvori CapEx v OpEx." },
    { q: "Kaj pomeni elastičnost oblaka?", o: ["Hitro povečanje ali zmanjšanje virov glede na potrebe", "Fizična odpornost strežnikov", "Neomejen brezplačen prostor", "Da podatki nikoli niso izgubljeni"], c: 0, e: "Scale up/down, scale out/in." },
    { q: "Kaj je prednost on-premise pred oblakom?", o: ["Popoln nadzor nad podatki in strojno opremo", "Ni začetnih stroškov", "Neomejena skalabilnost v minutah", "Ponudnik skrbi za hlajenje"], c: 0, e: "On-prem = kontrola, a tudi odgovornost." },
    { q: "Kdo je pri IaaS odgovoren za fizično varnost podatkovnega centra?", o: ["Ponudnik", "Stranka", "Oba enako", "Nihče"], c: 0, e: "Od virtualizacije navzdol pri IaaS skrbi ponudnik." },
    { q: "Pri PaaS ponudnik skrbi za …", o: ["OS in izvajalno okolje", "Podatke in uporabnike", "Kodo aplikacije", "Gesla uporabnikov"], c: 0, e: "Stranka pri PaaS prinese le aplikacijo in podatke." },
    { q: "Kaj je hibridni oblak?", o: ["Kombinacija lastne (on-prem/zasebne) infrastrukture in javnega oblaka", "Oblak samo za hibridna vozila", "Dva SaaS ponudnika", "Oblak brez interneta"], c: 0, e: "Hibridni = on-prem + javni oblak." },
    { q: "Leta 2006 je Amazon predstavil storitev …", o: ["S3", "Docker", "ESX", "Active Directory"], c: 0, e: "Amazon S3 (14. 3. 2006) – začetek oblaka kot storitvenega modela." }
  ],
  cards: [
    ["Računalništvo v oblaku", "Viri kot storitev prek interneta, na zahtevo, plačilo po porabi"],
    ["5 lastnosti oblaka (NIST)", "Samopostrežba, dostop prek omrežja, združevanje virov, elastičnost, merjena storitev"],
    ["CapEx → OpEx", "Namesto nakupa opreme plačujemo storitev po porabi"],
    ["IaaS", "Infrastruktura (VM, mreža, shramba); stranka: OS naprej. Npr. AWS EC2, Azure VM"],
    ["PaaS", "Platforma; stranka: koda + podatki. Npr. Azure App Service"],
    ["SaaS", "Gotova aplikacija; stranka: podatki + dostop. Npr. Microsoft 365"],
    ["Deljena odgovornost", "Ponudnik: varnost OBLAKA; stranka: varnost V oblaku. Podatki in dostop vedno stranka."],
    ["On-prem +", "Nadzor, podatki v hiši, deluje brez interneta, predvidljivi stroški"],
    ["On-prem −", "Visok začetni vložek, HW/elektrika/hlajenje, počasna skalabilnost"],
    ["Oblak +", "Elastičnost, plačilo po porabi, ni skrbi za DC, globalno, visoki SLA"],
    ["Oblak −", "Lock-in, odvisnost od interneta, stroški pri stalni rabi, skladnost/lokacija podatkov"],
    ["Modeli postavitve", "Javni, zasebni, hibridni, multi-cloud"]
  ]
});

/* ============================================================
   9. SPREMLJANJE, VARNOSTNE KOPIJE
   ============================================================ */
CH.push({
  id: "monitoring",
  title: "Spremljanje sistemov in varnostne kopije",
  icon: "📈",
  read: `
<h3>Zakaj je monitoring pomemben?</h3>
<ul>
  <li><b>Zgodnje odkrivanje težav</b> – preden jih opazijo uporabniki (npr. disk 90 % poln, degradiran RAID).</li>
  <li><b>Zagotavljanje SLA</b> – merimo razpoložljivost in odzivnost.</li>
  <li><b>Hitrejša diagnostika</b> – korelacija metrike + loga + simptoma → vzrok, ne samo simptom (krajši RTO).</li>
  <li><b>Načrtovanje kapacitet</b> – trendi (disk raste → kupimo pravočasno).</li>
  <li><b>Varnost</b> – zaznavanje napadov (neuspešne prijave, nenavaden promet).</li>
  <li>Preverjanje, da varnostne kopije res tečejo (GitLab – opozorila niso nikogar dosegla).</li>
</ul>
<div class="tip">»Monitoring brez uporabnega alarma je samo zbiranje številk.« Alarm mora biti povezan z ukrepanjem (in runbookom).</div>

<h3>Kaj spremljamo?</h3>
<ul>
  <li><b>Sistemski viri:</b> CPU (obremenitev), RAM (poraba, swap), disk (zasedenost, V/I, zdravje – SMART, stanje RAID), mreža (promet, napake, zakasnitev).</li>
  <li><b>Stanje storitev in procesov</b> – ali DNS, web, baza tečejo in odgovarjajo (port test, HTTP check).</li>
  <li><b>Dosegljivost</b> – ping, odzivni čas, potek certifikatov.</li>
  <li><b>Logi in varnostni dogodki</b> – napake, neuspešne prijave (4625), spremembe.</li>
  <li><b>Zmogljivost, trendi in kapaciteta</b>.</li>
  <li><b>Strojna oprema</b> – temperatura, ventilatorji, napajalniki (BMC/IPMI).</li>
  <li><b>Varnostne kopije</b> – uspešnost poslov.</li>
</ul>
<p><b>Interpretacija:</b> visok CPU ni vedno problem, če je pričakovan; disk raste počasi = kapacitetni signal; nenaden skok napak v logih = opozorilo.</p>

<h3>Orodja</h3>
<table>
<tr><th>Orodje</th><th>Namen</th></tr>
<tr><td>Zabbix</td><td>agenti, predloge, pragovi in alarmi</td></tr>
<tr><td>Prometheus + Grafana</td><td>metrike in nadzorne plošče</td></tr>
<tr><td>Uptime Kuma</td><td>preverjanje dosegljivosti storitev</td></tr>
<tr><td>Windows</td><td>Event Viewer, Performance Monitor</td></tr>
<tr><td>Linux</td><td>journalctl, top/htop, df, ss</td></tr>
<tr><td>Centralni dnevniki</td><td>syslog, Graylog, ELK</td></tr>
</table>
<p>Pristopi: <b>agent-based</b> (agent na strežniku) in <b>agentless</b> (SNMP, ping, WMI, SSH).</p>

<h3>Varnostne kopije</h3>
<table>
<tr><th>Vrsta</th><th>Kaj kopira</th><th>Obnova v sredo (polna v nedeljo)</th></tr>
<tr><td><b>Polna</b></td><td>vse</td><td>zadnja polna</td></tr>
<tr><td><b>Inkrementalna</b></td><td>spremembe od <b>zadnje kopije</b> (katerekoli)</td><td>polna + pon + tor + sre</td></tr>
<tr><td><b>Diferencialna</b></td><td>spremembe od <b>zadnje polne</b></td><td>polna + sreda</td></tr>
</table>
<p>Inkrementalna: hitro kopiranje, počasnejša obnova. Diferencialna: kopije rastejo, obnova hitrejša.</p>
<p><b>Pravilo 3-2-1-1-0:</b> <b>3</b> kopije podatkov, <b>2</b> različna medija, <b>1</b> kopija na drugi lokaciji, <b>1</b> kopija brez povezave ali nespremenljiva (immutable), <b>0</b> napak pri preverjeni obnovi. Dodatna »1« in »0« sta odgovor na izsiljevalsko programsko opremo.</p>
<ul>
  <li><b>Backup brez testiranega restore-a ni backup.</b></li>
  <li>Retention – kako dolgo hranimo; kaj kopiramo: podatke, konfiguracije, baze, certifikate, System State AD.</li>
  <li>Pogoste napake: nihče ne preverja, kopija na isti lokaciji, restore nikoli testiran.</li>
  <li><b>Replikacija ni varnostna kopija</b> – napako ali okužbo takoj prenese povsod.</li>
</ul>
<div class="case"><b>Maersk in NotPetya, 2017:</b> zlonamerna koda prek okužene posodobitve računovodskega programa; okuženi vsi povezani DC (replikacija je okužbo prenesla). Rešila jih je kopija AD na DC v Gani, ki je bil po naključju brez elektrike (offline). Nauk: AD potrebuje offline kopijo, obnovo po katastrofi je treba vaditi.</div>
`,
  exam: [
    { q: "Zakaj je monitoring pomemben za delovanje strežniških sistemov?",
      a: "Zgodnje odkrivanje težav, preden jih opazijo uporabniki; zagotavljanje in merjenje SLA; hitrejša diagnostika vzroka (korelacija metrik in logov → krajši RTO); načrtovanje kapacitet iz trendov; zaznavanje varnostnih dogodkov; preverjanje varnostnih kopij. Alarm mora biti povezan z ukrepanjem." },
    { q: "Katere vrste informacij spremljamo pri nadzoru strežnikov?",
      a: "Sistemske vire: CPU, RAM (in swap), disk (zasedenost, V/I, SMART, RAID), mreža (promet, napake). Stanje storitev in procesov, dosegljivost in odzivni čas, potek certifikatov, logi in varnostni dogodki (neuspešne prijave), zmogljivost in trende, strojno opremo (temperatura, napajalniki), uspešnost varnostnih kopij." },
    { q: "Polna kopija v nedeljo, nato inkrementalne. Disk odpove v sredo. Katere kopije potrebujete?",
      a: "Polno (nedelja) + inkrementalne pon, tor in sre – vse po vrsti. Pri diferencialnih bi zadostovali polna + sreda." },
    { q: "Kaj pomenita dodatni »1« in »0« v pravilu 3-2-1-1-0?",
      a: "»1« – ena kopija brez povezave ali nespremenljiva (immutable), ki je izsiljevalska koda ne more šifrirati ali izbrisati. »0« – nič napak pri preverjeni (testirani) obnovi." },
    { q: "Zakaj replikacija domenskih krmilnikov ni varnostna kopija?",
      a: "Replikacija vsako spremembo – tudi napako, izbris ali okužbo – takoj prenese na vse DC. Primer Maersk/NotPetya: okuženi so bili vsi povezani DC; rešil jih je le offline DC v Gani." }
  ],
  mcq: [
    { q: "Kaj je glavni namen monitoringa?", o: ["Zgodnje odkrivanje težav in hitrejša diagnostika", "Zamenjava varnostnih kopij", "Povečanje števila uporabnikov", "Šifriranje podatkov"], c: 0, e: "Monitoring = zgodnje opozarjanje + diagnostika + kapacitete." },
    { q: "Disk počasi, a vztrajno raste. Kaj to pomeni?", o: ["Kapacitetni signal – načrtuj širitev", "Takojšen incident", "Okvara RAID", "Napad"], c: 0, e: "Trend → načrtovanje kapacitet." },
    { q: "Katero orodje je namenjeno metrikam in nadzornim ploščam?", o: ["Prometheus + Grafana", "Trivy", "sysprep", "Netplan"], c: 0, e: "Prometheus zbira metrike, Grafana jih prikazuje." },
    { q: "Inkrementalna kopija vsebuje spremembe od …", o: ["zadnje kopije (katerekoli)", "zadnje polne kopije", "začetka leta", "zadnjega ponovnega zagona"], c: 0, e: "Diferencialna = od zadnje polne." },
    { q: "Polna v nedeljo + diferencialne. Odpoved v sredo – kaj potrebujemo?", o: ["Polno + sredo", "Polno + pon + tor + sre", "Samo sredo", "Samo polno"], c: 0, e: "Diferencialna vsebuje vse od polne." },
    { q: "Kaj pomeni »3« v pravilu 3-2-1?", o: ["3 kopije podatkov", "3 lokacije", "3 dni hrambe", "3 diski v RAID"], c: 0, e: "3 kopije, 2 medija, 1 off-site." },
    { q: "Kaj je »0« v pravilu 3-2-1-1-0?", o: ["0 napak pri preverjeni obnovi", "0 kopij v oblaku", "0 stroškov", "0 dni hrambe"], c: 0, e: "Obnovo testiramo in preverimo." },
    { q: "Kaj je rešilo Maersk pri NotPetya?", o: ["Offline domenski krmilnik v Gani", "Replikacija AD", "RAID 10", "Posnetek VM"], c: 0, e: "Krmilnik je bil zaradi izpada elektrike brez povezave." },
    { q: "Katera trditev je pravilna?", o: ["Backup brez testiranega restore-a ni backup", "RAID je dovolj namesto kopije", "Replikacija je varnostna kopija", "Posnetek VM je varnostna kopija"], c: 0, e: "Ključno pravilo strežniškega dela." },
    { q: "Kaj je agentless monitoring?", o: ["Nadzor brez nameščenega agenta (SNMP, ping, WMI)", "Nadzor brez alarmov", "Nadzor brez ljudi", "Nadzor samo v oblaku"], c: 0, e: "Agent-based zahteva program na strežniku." }
  ],
  cards: [
    ["Zakaj monitoring?", "Zgodnje odkrivanje, SLA, diagnostika, kapacitete, varnost"],
    ["Kaj spremljamo?", "CPU, RAM, disk, mreža, storitve, dosegljivost, logi, varnostni dogodki, trendi, HW, backupi"],
    ["Monitoring brez alarma …", "… je samo zbiranje številk"],
    ["Zabbix", "Agenti, predloge, pragovi, alarmi"],
    ["Prometheus + Grafana", "Metrike + nadzorne plošče"],
    ["Inkrementalna kopija", "Spremembe od zadnje kopije; obnova = polna + vse inkrementalne"],
    ["Diferencialna kopija", "Spremembe od zadnje polne; obnova = polna + zadnja diferencialna"],
    ["3-2-1-1-0", "3 kopije, 2 medija, 1 off-site, 1 offline/immutable, 0 napak pri obnovi"],
    ["Replikacija ≠ backup", "Napako/okužbo prenese povsod (Maersk/NotPetya)"],
    ["Maersk 2017", "NotPetya okužil vse DC; rešil jih offline DC v Gani"]
  ]
});

/* ============================================================
   10. ZGODOVINA
   ============================================================ */
CH.push({
  id: "zgodovina",
  title: "Zgodovina in razvoj tehnologij",
  icon: "📜",
  read: `
<h3>Zakaj poznati zgodovino?</h3>
<ul>
  <li><b>Tehnologije rešujejo probleme</b> – če poznamo problem, ki ga je tehnologija rešila, jo bolje razumemo in pravilno uporabimo (npr. DNS je rešil nepregledne host tabele).</li>
  <li><b>Standardi omogočajo interoperabilnost</b> – TCP/IP, DNS, HTTP, OCI so razlog, da sistemi različnih proizvajalcev sodelujejo.</li>
  <li><b>Principi ostajajo, orodja se menjajo</b> – odjemalec–strežnik, redundanca, izolacija (chroot → VM → kontejnerji), centralno upravljanje.</li>
  <li>Razumemo <b>dediščino</b> v današnjih sistemih (zastareli protokoli kot SMBv1, zakaj ima AD DNS v jedru) in lažje ocenimo nove trende.</li>
</ul>

<h3>Časovnica</h3>
<table>
<tr><th>Leto</th><th>Dogodek</th><th>Pomen</th></tr>
<tr><td>1964</td><td>IBM System/360</td><td>družina združljivih računalnikov – platforma, standardizacija</td></tr>
<tr><td>1969</td><td>ARPANET</td><td>29. 10. 1969 UCLA → SRI; prva host-to-host komunikacija</td></tr>
<tr><td>1969</td><td>Unix (Bell Labs)</td><td>večuporabniški, večopravilni; procesi, pravice</td></tr>
<tr><td>1971</td><td>e-pošta</td><td>Ray Tomlinson, »@« – prva kritična storitev</td></tr>
<tr><td>1973</td><td>Ethernet (Xerox PARC)</td><td>temelj LAN omrežij</td></tr>
<tr><td>1983</td><td>TCP/IP (»flag day« 1. 1.)</td><td>standardizacija, interoperabilnost</td></tr>
<tr><td>1983</td><td>DNS (Paul Mockapetris, RFC 882/883)</td><td>od host tabel k porazdeljenemu sistemu</td></tr>
<tr><td>1988</td><td>RAID (UC Berkeley)</td><td>več poceni diskov namesto enega dragega</td></tr>
<tr><td>1989–1993</td><td>WWW (Tim Berners-Lee, CERN)</td><td>splet, HTTP, spletni strežniki</td></tr>
<tr><td>1991</td><td>Linux (Linus Torvalds)</td><td>odprtokodna strežniška osnova (oblak, kontejnerji)</td></tr>
<tr><td>1993</td><td>Windows NT 3.1</td><td>osnova Windows Server in AD</td></tr>
<tr><td>1995</td><td>Apache</td><td>vzpon spletnih strežnikov, skupnostni razvoj</td></tr>
<tr><td>2000</td><td>Active Directory</td><td>centralno upravljanje identitet (LDAP, Kerberos, DNS, GPO)</td></tr>
<tr><td>2001</td><td>VMware ESX</td><td>virtualizacija strežnikov, konsolidacija</td></tr>
<tr><td>2006</td><td>Amazon S3 / AWS</td><td>oblak kot storitveni model</td></tr>
<tr><td>2013</td><td>Docker</td><td>standardizacija kontejnerjev</td></tr>
<tr><td>2014</td><td>Kubernetes</td><td>orkestracija kontejnerjev (navdih: Google Borg)</td></tr>
</table>

<h3>Vpliv izbranih dogodkov (za izpitno vprašanje izberi enega)</h3>
<p><b>ARPANET (1969):</b> prvo omrežje s preklapljanjem paketov in prva komunikacija med računalniki na daljavo (UCLA → SRI). Dokazal je, da lahko oddaljeni računalniki souporabljajo vire – temelj modela odjemalec–strežnik prek omrežja. Iz njega sta zrasla TCP/IP (1983) in internet; razvile so se prve omrežne storitve (e-pošta, prenos datotek). Vse današnje spletne in oblačne storitve temeljijo na tem.</p>
<p><b>DNS (1983):</b> nadomestil je centralno datoteko HOSTS, ki je z rastjo omrežja postala neobvladljiva. Uvedel je porazdeljen, hierarhičen sistem z delegacijo (koren → TLD → domena) in predpomnjenjem. Omogočil je rast interneta, e-pošto (MX), danes pa je temelj AD (SRV), spletnih storitev, oblaka in odkrivanja storitev. Zaradi tega je izpad DNS tako uničujoč (Facebook 2021).</p>
<p><b>Linux (1991):</b> brezplačen, odprtokoden Unixu podoben OS. Postal je prevladujoč strežniški OS – poganja večino spletnih strežnikov, javnih oblakov, superračunalnikov in je osnova kontejnerjev (namespaces, cgroups). Spodbudil je odprtokodni ekosistem (Apache, Nginx, KVM, Docker, Kubernetes) in znižal stroške infrastrukture.</p>
<p><b>VMware ESX (2001):</b> prvi široko uporabljen hipervizor tipa 1 za x86 strežnike. Omogočil je konsolidacijo (več strežnikov na enem gostitelju), selitev v živo, HA, predloge in posnetke. Spremenil je podatkovne centre in postavil temelj za oblak (IaaS je v osnovi virtualizacija na zahtevo).</p>
<p><b>AWS / Amazon S3 (2006):</b> infrastruktura kot storitev, plačilo po porabi, API dostop. Začel je dobo računalništva v oblaku (IaaS, PaaS, SaaS), uvedel model deljene odgovornosti, elastičnost in spremenil strežnike iz nakupa (CapEx) v storitev (OpEx).</p>
`,
  exam: [
    { q: "Zakaj je pomembno poznavanje zgodovine razvoja omrežij in strežniških sistemov?",
      a: "Tehnologije rešujejo konkretne probleme – če poznamo problem, tehnologijo bolje razumemo (DNS ↔ host tabele). Standardi (TCP/IP, DNS, HTTP, OCI) omogočajo interoperabilnost. Principi ostajajo, orodja se menjajo (izolacija: chroot → VM → kontejnerji). Razumemo dediščino v današnjih sistemih in lažje ocenimo nove trende." },
    { q: "Izberi en zgodovinski dogodek (ARPANET, DNS, Linux, VMware, AWS) in pojasni njegov vpliv.",
      a: "<b>Primer – DNS (1983, Paul Mockapetris):</b> nadomestil je centralno datoteko HOSTS, ki z rastjo ni bila več obvladljiva. Uvedel je porazdeljen, hierarhičen sistem z delegacijo in predpomnjenjem (TTL). Omogočil je rast interneta in e-pošte (MX); danes je temelj AD (zapisi SRV), spleta, oblaka in odkrivanja storitev – zato izpad DNS povzroči domino učinek (Facebook 2021). (Glej snov za ARPANET, Linux, VMware, AWS.)" }
  ],
  mcq: [
    { q: "Kdaj je bil predstavljen DNS?", o: ["1983", "1969", "1991", "2000"], c: 0, e: "Paul Mockapetris, RFC 882/883, 1983." },
    { q: "Katero leto je bila prva komunikacija prek ARPANET?", o: ["1969", "1983", "1973", "1991"], c: 0, e: "29. 10. 1969, UCLA → SRI." },
    { q: "Kaj se je zgodilo 1. 1. 1983?", o: ["ARPANET je prešel na TCP/IP", "Izšel je Linux", "Ustanovljen VMware", "Predstavljen Docker"], c: 0, e: "TCP/IP »flag day«." },
    { q: "Kdaj je izšel Linux?", o: ["1991", "1969", "1995", "2001"], c: 0, e: "Linus Torvalds, 1991." },
    { q: "Kdaj je izšel VMware ESX?", o: ["2001", "1998", "2006", "2013"], c: 0, e: "23. 3. 2001 (VMware ustanovljen 1998)." },
    { q: "Kaj je predstavil Amazon leta 2006?", o: ["S3 – začetek AWS oblaka", "Kubernetes", "Active Directory", "Hyper-V"], c: 0, e: "Amazon S3, 14. 3. 2006." },
    { q: "Active Directory je prvič izšel z …", o: ["Windows 2000 Server", "Windows NT 3.1", "Windows Server 2008", "Windows XP"], c: 0, e: "17. 2. 2000." },
    { q: "Kateri problem je rešil DNS?", o: ["Neobvladljive centralne host tabele", "Pomanjkanje IP naslovov", "Počasne diske", "Šifriranje prometa"], c: 0, e: "Prehod od host tabel k porazdeljenemu sistemu." },
    { q: "Kdo je predlagal World Wide Web?", o: ["Tim Berners-Lee (CERN)", "Linus Torvalds", "Ray Tomlinson", "Paul Mockapetris"], c: 0, e: "1989 predlog, 1991 javno." },
    { q: "Kdo je avtor mrežne e-pošte z znakom @?", o: ["Ray Tomlinson", "Tim Berners-Lee", "Vint Cerf", "Bill Gates"], c: 0, e: "1971, BBN." },
    { q: "Kateri sistem je navdihnil Kubernetes?", o: ["Google Borg", "VMware vCenter", "Unix cron", "Amazon EC2"], c: 0, e: "Kubernetes 2014 po vzoru internega Borga." },
    { q: "Zakaj poznati zgodovino?", o: ["Principi ostajajo, orodja se menjajo", "Ker se tehnologije nikoli ne spremenijo", "Zaradi licenc", "Ni pomembna"], c: 0, e: "Razumevanje problemov in standardov." }
  ],
  cards: [
    ["1964", "IBM System/360 – platforma, kompatibilnost"],
    ["1969", "ARPANET (UCLA → SRI) in Unix"],
    ["1971", "E-pošta, Ray Tomlinson, @"],
    ["1973", "Ethernet (Xerox PARC)"],
    ["1983", "TCP/IP flag day + DNS (Mockapetris)"],
    ["1988", "RAID (UC Berkeley)"],
    ["1991", "WWW javno + Linux"],
    ["1993", "Windows NT 3.1"],
    ["1995", "Apache"],
    ["2000", "Active Directory (Windows 2000 Server)"],
    ["2001", "VMware ESX"],
    ["2006", "Amazon S3 / AWS"],
    ["2013 / 2014", "Docker / Kubernetes"],
    ["Zakaj zgodovina?", "Tehnologije rešujejo probleme, standardi → interoperabilnost, principi ostajajo"]
  ]
});
