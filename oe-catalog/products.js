/**
 * Over Easy Technologies — product catalog config
 *
 * Edit this file to change copy, images, features, setlist, or add/remove products.
 * This is the single source of truth for catalog copy — oe-product tooling reads from here.
 * Paths are relative to over-easy-products.html (repo root), under assets/over-easy/
 *
 * purchaseUrl — optional. Story reader (#story/N/read), Ko-fi, etc. Hash-only
 * story links are resolved to the site root by over-easy-products.html.
 * Omit for “Coming soon!” products.
 *
 * newArrival — optional boolean. Tagged products show a green “New!” badge on
 * the thumbnail and appear in the New Arrivals! tab (default catalog landing).
 *
 * New products: npm run oe-product -- "Product Name"
 *
 * Editor: word-wrap + no autocomplete — see .vscode/settings.json (oe-catalog language).
 */
window.OVER_EASY_CATALOG = {
  brand: {
    name: "Over Easy Technologies",
    tagline: "Premium lifestyle hardware for the modern woman.",
    logo: "assets/brands/overeasy_logo_v2_raw_eggs_minimal.png",
  },

  categories: [
    { id: "fashion", label: "Fashion" },
    { id: "media", label: "Media" },
    { id: "medical", label: "Medical Equipment" },
    { id: "pharmaceuticals", label: "Pharmaceuticals" },
    { id: "self-defense", label: "Self Defense" },
    { id: "discipline", label: "Discipline & Security" },
    { id: "sex-toys", label: "Sex Toys" },
    { id: "kitchen-gadgets", label: "Kitchen Gadgets" },
    { id: "skill-training", label: "Skill Training", hidden: true },
  ],

  products: [
    {
      id: "nevermore-lastshots",
      category: "fashion",
      newArrival: true,
      purchaseUrl: "../#story/63/read",
      name: "Nevermore™ LastShots Pendant",
      model: "OET-NMLS-1",
      image:
        "assets/over-easy/scenes/nevermore-keepsakes/overeasy_nevermore_lastshots_pendant_cleavage_v5.jpg",
      images: [
        {
          path: "assets/over-easy/scenes/nevermore-keepsakes/overeasy_nevermore_lastshots_pendant_cleavage_v5.jpg",
          caption:
            "Opal from across the room. The remains of his bloodline, up close.",
        },
      ],
      tagline: "One last contribution from a most precious pair of gems.",
      description:
        "An elegant vial to capture his final orgasm before you remove his testicles.\nIf purchasing as a companion piece to your KeepSakes, make sure to fill the 'setting' with his 'gem' before having him clipped and dipped.",
    },
    {
      id: "pharmaceuticals",
      category: "pharmaceuticals",
      newArrival: true,
      purchaseUrl: "../#story/48/read/6",
      name: "Over Easy Pharmaceuticals",
      model: "OET-RX-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_pharmaceuticals_bottle_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_pharmaceuticals_bottle_v1.png",
        },
      ],
      tagline: "His body, your choice.",
      description:
        "When a man's body doesn't quite work the way you'd prefer, chemical adjustments can be cheaper and easier than surgical ones. Choose from a range of OverEasy products to make sure his cock and balls are functioning exactly as you'd like. Available in pills, injections, or powder satchets to mix into his coffee, when you want a more discreet option.",
      sizeOptions: [
        {
          id: "prescription",
          label: "Prescription",
          options: [
            {
              value: "feelmax",
              label: "FeelMax sensation maximizers",
              description:
                "When you want him to feel absolutely everything, and more. FeelMax massively increases male sensitivity to touch, heat, pressure and pain, making every kiss, stroke, squeeze and punch that much more intense.",
            },
            {
              value: "staydown",
              label: "LimpHard arousal freezer",
              description:
                "When you've got his cock just as you like it and don't want it to change. LimpHard freezes his arousal at the exact level it's at, permanently. Want him quivering on the edge of orgasm for the rest of his life, or just sad and limp? Just inject him with LimpHard at the point of preferred arousal and he'll be yours forever.",
            },
            {
              value: "tenderpoint",
              label: "Keepimup stimulants",
              description:
                "For the boys with a low pain tolerance, it can be dispapointing seeing them pass out before you're done having fun. Keepimup keeps him conscious through any type of physical stimulation, pleasurable or painful.",
            },
            {
              value: "cockburster",
              label: "CockBurster arousal serum (ultra-maximum extra strength)",
              description:
                "When you really want to see him explode. Not recommended for long term partners.",
            },
            {
              value: "tg",
              label: "TestiGrow male enhancement formula",
              description:
                "When he's got cherries but you're prefer grapefruits. TestiGrow increases both size and density of his two most relevant bits. Side effects include mild nausea, extraordinary pain, slight dizziness, and occasionally ruptured testicles.",
            },
            {
              value: "shrink",
              label: "Shrinkadink male dehancement formula",
              description:
                "For the man that's got a little too much of a good thing. If you're looking to take more than five inches off your man, consult a doctor first so you don't accidentally invert him entirely.",
            },
            {
              value: "lastcall",
              label:
                "LastCall permanent erectile and testicular extraction formula",
              description:
                "When he's had enough sex for life and you want one last hurrah. LastCall will have him spurting the remains of his testicles out of his dick. Make sure to rupture his testicles BEFORE dosing!",
            },
            {
              value: "treetrim",
              label:
                "TreeTrim permanent male contraceptive (sold unbranded as Nokidsinol)",
              description:
                "Vasectomies are so inconvenient. Who wants to book a whole appointment, just so you can watch your favorite toy sit on a frozen bag of peas for two weeks? One dose of TreeTrim in his morning coffee and you'll be having worry-free condom-free sex with him for as long as he interests you.",
            },
            {
              value: "ec",
              label: "EunuchCalm mood stabilizer",
              description:
                "Wipes out every trace of testosterone from his body, permanently. Perfect for overly willful husbands, boyfriends or nephews.",
            },
            {
              value: "dd",
              label: "DripiDick seminal incontinence inducer",
              description:
                "Some men take hours to achieve orgasm. It can be a real nuisance. DripiDick ensures he'll never last again. Each dose erodes his stamina more, and a full prescription will leave him dribbling semen out of his prick as soon as his testicle produce it, for the rest of his life.",
            },
            {
              value: "turn",
              label:
                "Turnimout sexual orientation reverser and rectal relaxant",
              description:
                "Straight men can be so annoying stubborn to experimentation. Slip some Turnimout into his drink, and you can have the most heterosexual man spreading his cheeks and begging for his next cock.",
            },
          ],
        },
      ],
    },
    {
      id: "ball-killers",
      category: "fashion",
      purchaseUrl: "../#story/62/read",
      name: "Ball Killers™",
      model: "OET-BK-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_ball_killers_heels_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_ball_killers_heels_v1.png",
          caption: "Ball Killers™ — patent pumps on white background",
        },
        {
          path: "assets/over-easy/ballkiller.png",
          caption:
            "As stylish as they are dangerous, these functional heels will keep you sexy and safe.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_izzie_punctured_hold_ball_killers_v3.png",
          caption:
            "Izzie just used her Ball Killers™ to enforce some very firm boundaries on the dance floor. That's one girl who knows her worth - and one boy who's never going to have kids! He's getting carted off to the hospital to get his scrotum sewed back together. She's heading to the bathroom to wipe off the breeding hazard he rudely spurted onto her Ball Killer ™.",
        },
        // {
        //   path: "assets/over-easy/scenes/overeasy_catalog/overeasy_ball_killers_dept_store_demo_caption_v1.png",
        //   caption:
        //     "Tungsten toes for when sorry isn't enough — shattered testicles, zero regrets.",
        // },
      ],
      tagline: "Fashionable. Functional. Pointed.",
      description:
        "Self-defense you can wear to dinner. Glossy patent pumps with tungsten-tipped points at heel and toe — as sexy on the dance floor as they are useful when someone needs a very direct lesson in boundaries. Be sure to clean thoroughly between uses!",
    },
    {
      id: "eunuchcorn-denim",
      category: "fashion",
      purchaseUrl: "../#story/62/read",
      name: "EunuchCorn™ Denim",
      model: "OET-EC-D1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_eunuchcorn_denim_v1.png",
      tagline: "Jeans for those out of the gene pool.",
      description:
        "Finally — denim that fits what's left. EunuchCorn jeans and shorts feature an ultra-high seam and extra-tight flat front: no embarrassing loose crotch, no pointless zipper bulge, just the confident silhouette of a man who's already said goodbye to his legacy.",
      features: [
        "Jeans and jean shorts — same fit, your choice",
        "Confident, proud, unmistakeable EunuchCorn branding - so you can show off your fashion sense and status as a eunuch to the world",
      ],
      sizeOptions: [
        {
          id: "arch",
          label: "Pants type",
          options: [
            {
              value: "ultra-short",
              label:
                "Ultra-short SackShower edition (for the especially confident eunuch)",
            },
            { value: "short", label: "Booty shorts" },
            { value: "full length", label: "Full-length jeans" },
          ],
        },
        {
          id: "arch",
          label: "Eunuch arch",
          options: [
            { value: "high", label: "High-slung eunuch arch" },
            { value: "medium", label: "Medium eunuch arch" },
            { value: "low", label: "Low-slung eunuch arch" },
          ],
        },
      ],
    },
    {
      id: "bronze-trophy-earrings",
      category: "fashion",
      purchaseUrl: "../#story/12/read",
      name: "Nevermore™ Keepsakes Custom-Made Bronze Earrings",
      model: "OET-BTE-1",
      image:
        "assets/over-easy/scenes/nevermore-keepsakes/overeasy_bronze_testicle_earrings_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/nevermore-keepsakes/overeasy_bronze_testicle_earrings_v1.png",
          caption: "Every pair of Nevermore™ Keepsakes is completely unique.",
        },
        {
          path: "assets/over-easy/nevermore_mom_earrings.png",
          caption:
            "Nevermore™ aren't just for high fashion - her son's Keepsakes on her ears answers all those pesky questions about why she doesn't have grandkids yet.",
        },
        {
          path: "assets/over-easy/nurse_bronze.png",
          caption:
            "Even appropriate for the professional woman, Nurse Sarah subtly shows off her husband's love to her coworkers and patients via her Nevermores™.",
        },
        {
          path: "assets/over-easy/wearing_bronze.png",
          caption:
            "Model Asta wears her newest set of Nevermore™ Keepsakes, given to her by her latest one night stand (whose name unfortunately escapes her).",
        },
        {
          path: "assets/over-easy/nevermore_college_earrings.png",
          caption:
            "Lucia is embarassed to admit it, but deep down she loves being the first of her friends to get her own pair of Nevermores™ - she really has the best boyfriend on campus!",
        },
        {
          path: "assets/over-easy/mom_earring.png",
          caption:
            "After you break up with him, you can wear the pair of Nevermores™ your ex gave you to first dates so men know you know your worth.",
        },
        {
          path: "assets/over-easy/scenes/nevermore-keepsakes/overeasy_nevermore_keepsakes_two_pairs_men_cringing_v1.png",
          caption:
            "When you've got two beaus you can't decide between - ask them both for their Keepsakes and see which one is more devoted. And if they're BOTH truly in love with you, that extra pair can make a fantastic white elephant gifts for your girlfriends.",
        },
        {
          path: "assets/over-easy/scenes/nevermore-keepsakes/overeasy_nevermore_keepsakes_two_friends_chatting_v2.png",
          caption:
            "Pendant Nevermores™ available when your lover has a little less (or more!) to donate and you'd like your jewelry symmetrical.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_earrings_latina_curvy_v3.png",
          caption:
            "If bronze is too heavyweight for you, Nevermore Clarity Keepsakes are for you. With a patented rosin plasticine coating, these beautiful pieces let you and your eunuch admire all those gorgeous veins and vesicles that used to supply his balls with life. Try wearing them while you sit on his face to really cement his understanding of your dominance.",
        },
      ],
      tagline: "His loss is your gain.",
      description:
        "The problem with those beautiful nights of passion is that they don't last. Over Easy's bronzing services give you a permanent reminder of that most memorable moment in the life of your husband, partner, or one night stand.",
    },
    {
      id: "church-broken-tree-pendant",
      category: "fashion",
      purchaseUrl: "../#story/62/read",
      name: "Church of the Broken Tree Devotional Pendant",
      model: "CBT-PND-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/church_broken_tree_pendant_product_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/church_broken_tree_pendant_product_v1.png",
          caption: "Devotional pendant — pewter on silver cable chain",
        },
        {
          path: "assets/characters/kay.png",
          caption: "Model: Kay",
        },
        {
          path: "assets/characters/abby.png",
          caption: "Model: Abby",
        },
      ],
      tagline: "Wear your faith where he can see it.",
      description:
        "For the spiritual girl who wants a reminder of the Goddess's promise - that what hangs between his legs was never meant to last.",
    },
    {
      id: "cherry-pop-album",
      category: "media",
      purchaseUrl: "../#story/62/read",
      name: "Cherry Pop! — Plum Dumb & Permanently Done",
      model: "CP-PDPD-001",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/cherry_pop_album_cover_product_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/cherry_pop_album_cover_product_v1.png",
          caption: "Album cover — Plum Dumb & Permanently Done",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/cherry_pop_album_vinyl_record_v1.png",
          caption: "Vinyl LP",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/cherry_pop_album_cd_jewel_v1.png",
          caption: "CD jewel case",
        },
      ],
      tagline: "Live from the Mush Pit.",
      description:
        "The latest Cherry Pop! release — Plum Dumb & Permanently Done, recorded live from their show at Brokeberry Mall. With microphones beneath every panel of the dance floor, every pop and squick from the band's most legendary mush pit is captured in perfect audio fidelity. Available on CD and vinyl.",
      setlist: [
        "Crushed to Bits",
        "The Leafless Tree",
        "Shredded Seed",
        "CRUNCH. POP. SQUICK. DEFEAT.",
        "Plum Dumb and Permanently Done",
        "You Only Need One!",
        "What's Yours is Mine, What's Mine is Mine",
        "So Easy to Break",
        "I Know Why the Caged Cock Leaks (spoken word)",
        "You Don't Even Need One (remix)!",
        "We've Both Split Up Now",
      ],
      features: ["Parental advisory: Explicit Content"],
    },
    {
      id: "gonadal-integrity-poster",
      category: "media",
      purchaseUrl: "../#story/62/read",
      name: "Comparative Gonadal Integrity Poster",
      model: "OET-GIP-24",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_comparative_gonadal_integrity_poster_realistic_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_comparative_gonadal_integrity_poster_realistic_v1.png",
          caption: "Current edition — full-color anatomical plate",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_comparative_gonadal_integrity_poster_v1.png",
          caption: "Vintage edition — sepia medical engraving",
        },
      ],
      tagline: "Before. After. On your wall.",
      description:
        "For the classy, intellectual castratrix, or just any woman who wants to learn about the specifics of his testicular organs. Shows a testicle before and after its rupture, in full-color or sepia editions. Custom posters available; make sure to book your appointment with an OverEasy sales representative to coincide with when you plan on popping him.",
      sizeOptions: [
        {
          id: "edition",
          label: "Edition",
          options: [
            {
              value: "full-color",
              label: "Full-color anatomical plate",
              imageIndex: 0,
            },
            {
              value: "sepia",
              label: "Vintage sepia medical engraving",
              imageIndex: 1,
            },
            {
              value: "custom",
              label:
                "Custom printed photorealistic copy (requires booking a home visit from an OverEasy sales representative to meet the unlucky boyfriend or husband)",
              disabled: true,
            },
          ],
        },
      ],
    },
    {
      id: "testicular-lifecycle-prints",
      category: "media",
      purchaseUrl: "../#story/62/read",
      name: "Life stages of a Testicle — Framed Print Set",

      model: "OET-TL-6",
      image:
        "assets/over-easy/previews/overeasy_testicular_lifecycle_warning_preview_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/00_healthy_framed_v1.png",
          caption: "01 - Healthy",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/01_bruised_framed_v3.png",
          caption: "02 - Bruised",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/02_damaged_framed_v2.png",
          caption: "03 - Damaged",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/03_emaciated_framed_v2.png",
          caption: "04 - Emaciated",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/04_still_barely_alive_framed_v1.png",
          caption: "05 - Still Barely Alive",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/ch19_judah_luna_scan_crosssection_timelapse/05_ruptured_framed_v1.png",
          caption: "06 - Ruptured",
        },
      ],
      tagline: "Educate, then disintegrate.",
      description:
        "Six framed clinical cross-sections documenting the lifecycles of a testicle — from healthy and fertile to bruised, irreversibly compromised, hollowed out, stubbornly clinging on to life, and finally, POPPED. Educate your roommates, step-sons, patients and boyfriends on what you could put them through with these classy, full-color anatomical prints.",
    },
    {
      id: "gonadal-trauma-reference-plates",
      category: "media",
      name: "Testicular Trauma Reference Plates",

      model: "OET-GTR-8",
      image:
        "assets/over-easy/previews/overeasy_testicular_trauma_plates_warning_preview_v1.png",
      images: [
        {
          path: "assets/over-easy/plates/lopsided.png",
          caption:
            "Even without a rupture, a severe kick can have permanently implications for your manhood. This man recieved an incredibly hard kick to his testicles from a young woman who was participating in a social media 'prank' trend. As a result, his right testicle has completely withered away, and no longer produces either sperm or testosterone. We recommended a unilateral orchiectomy to remove the dysfunctional gonad, but he insisted he keep it...for sentimental reasons, if not reproductive ones.",
        },
        {
          path: "assets/over-easy/plates/punctured.png",
          caption:
            "Be careful of a recently punctured testicle - the high pressure jet of raw semen shooting out from directly inside his gonad can be especially sticky! This injury is the result of a well-prepared woman defending herself from her attacked with her patended BallKillers. Although we couldn't ethically remove the pervert's remaining functional testicle, we may have 'accidentally' forgotten to give him anesthesia before clumsily removing the injured organ.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_neq_gouge_leak_v4.png",
          caption:
            "This poor man's partner wanted to show him exactly what the inequality inherent to the patriarchy feels like to a woman. He'll be a much better feminist now! Testing showed that he's still got a fair amount of testosterone and sperm sloshing around in those slashed up testicles, so we'll just stitch him back up and send him on his way.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_torsion_v1.png",
          caption:
            "A testicular torsion might not look as scary as some of the other injuries, but it's just as permanent and damaging if left untreated for too long. Remember, boys, if you feel ANY pain in your balls, don't risk it - head to the hospital immediately! This poor man wasn't quite fast enough, unfortunately. His balls have been without circulation for much too long to salvage; we'll have to snip them off.",
        },
        {
          path: "assets/over-easy/plates/healthy_veiny_two_veiny_naked_balls_pressed_so_flat_they_will__v1.png",
          caption:
            "Contrary to popular belief, testicles can be pressed incredibly flat without permanent damage. Even pancake-flat ones can be reinflated, with suitably competent treatment. Not these ones, though. This is way too flat. This man will not be having children.",
        },
        {
          path: "assets/over-easy/plates/healthy_veiny_four_hemispheres_inside_intact_scrotal_skin_sack_v1.png",
          caption:
            "Similar to tree rings, the best way to tell how old a testicle is is to slice it in half and look inside. The especially thick and healthy tubules inside this one tells us that this young man was especially fertile, likely with a sperm count that dwarfed others in his age group. If our enthusiastic young intern hadn't so hastily bisected his gonads for no reason, he likely would've gone on to have many children.",
        },
        {
          path: "assets/over-easy/plates/healthy_veiny_trio_of_three_testicles_of_different_sizes_side__v2.png",
          caption:
            "Triorchidism is more common than most people think. Unfortunately, the condition correlates strongly with testicular injuries. It's common for women of all ages to see his extra organ as an opportunity to more thoroughly experiment with more esoteric testicular torture, especially when all three gonads vary in size so drastically. This poor man was lucky enough to get away with some severe bruising, but we expect to see him in our clinic again soon.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_bruised_v3.png",
          caption:
            "Bruised testicles can usually recover their sperm count eventually, but this subject won't be so lucky. Our doctors determine his injuries are severe enough that each testicle only has a 30% chance recovery. This is low enough that our medical guidelines recommend immediate removal. He's about to be informed of the bad news so we can obtain his consent to remove both of his barely functioning gonads.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_exploded_v1.png",
          caption:
            "A classic ruptured testicle, symptomatic of an overly sarcastic male. We performed his orchiectomy right away, followed by a quick reminder of why he needs to remember to be polite to women at all time. A lesson he won't soon forget! Luckily, he'll live a perfectly happy life - a man truly only needs one ball to get by!",
        },
        {
          path: "assets/over-easy/plates/tied_off_2.png",
          caption:
            "This patient was initial perfectly healthy, but a slight mixup with his paperwork resulted in our intern treating him inappropriately with her elastrator. Unfortunately, by the time it was discovered, the damage was already done - his deadened testicles were promptly removed.",
        },
        {
          path: "assets/over-easy/plates/healthy_testicles_bilateral_external_nail_squeeze_rupture_v1.png",
          caption:
            "Live, unanesthetized vivisections can be uncomfortable for our subjects, but it's one of the most effective ways for a woman to truly understand the inner workings of a man's testicles. These pair were completely healthy when dissection started. They're still salvageable for now, but once the student has finished her assignment, they definitely won't be. She'll be sliding her forceps in carefully, extracting the delicate nutmeat inside bit by bit until he's fully castrated. Ignoring his screams is a big part of her challenge!",
        },
      ],
      tagline: "A rainbow of testicular trauma.",
      description:
        "A set of cross-section plates showing off every variety of testicular trauma, from the standard explosive rupture to the rarer gougings and twistings that can occur.",
    },
    {
      id: "hypersecretory-disorder-poster",
      category: "media",
      purchaseUrl: "../#story/62/read",
      name: "Hypersecretory Disorder Clinical Poster",
      model: "OET-HSD-24",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/lucas_hyperspermia_scrotum_textbook_diagram_v2.png",
      description:
        "Vintage textbook plate illustrating the effects of 'hypersecretory disorder', an antiquated name for what doctors now call 'hyperactive testicular disorder'. A great gift for the man who insists he has this mythical condition .",
    },
    {
      id: "biopsy-gun",
      category: "medical",
      purchaseUrl: "../#story/62/read",
      name: "Testicular Biopsy Gun™",
      model: "OET-TBG-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/testicular_biopsy_gun_device_v2.png",
      description:
        "Hospital-grade instrument for removing testicular tissue samples for analysis. Extra thick collection needle ensures adequate retrieval for even the toughest diagnoses. For recrational usage instead of sampling, simply detach the removable vial.",
    },
    {
      id: "bleach-wipes",
      category: "medical",
      purchaseUrl: "../#story/62/read",
      name: "Bleach Wipes™",
      model: "OET-BW-40",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_bleach_wipes_box_v2.png",
      tagline: "Snuff out those swimmers!",
      description:
        "Patented bleach wipes strong enough to neutralize every germ and ambitious future heir they touch, yet gentle enough for your most delicate bits. Essential for cleaning up any serious breeding hazard after a night of fun with a boy.",
      features: [
        "Neutralizes bacteria and sperm on contact — skin, fabric, or floor",
        "Safe for any vaginal PH, so you can really scrub deep and avoid any awkward pregnancies",
      ],
      sizeOptions: [
        {
          id: "pack-size",
          label: "Pack size",
          options: [
            { value: "purse", label: "30-count purse-sized pack" },
            { value: "home", label: "1,000-count home usage pack" },
            {
              value: "bulk",
              label: "50,000-count bulk sterilization commercial packs",
            },
          ],
        },
      ],
    },
    {
      id: "onenut-cup",
      category: "medical",
      purchaseUrl: "../#story/1/read",
      name: "OneNut© Cup",
      model: "OET-ONC-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_onenut_cup_v1.png",
      tagline: "Better safe than sorry.",
      description:
        "For men with only one remaining testicle, standard cups leave too much room — your lone survivor bounces, pinches, and slides into the gap. OneNut© cups are molded just for you, to protect what little you have left.",
      sizeOptions: [
        {
          id: "orientation",
          label: "Orientation",
          options: [
            { value: "left", label: "Leftie" },
            { value: "right", label: "Rightie" },
          ],
        },
        {
          id: "cup-size",
          label: "Cup size",
          options: [
            { value: "xxxs", label: "XXXS" },
            { value: "xxs", label: "XXS" },
            { value: "xs", label: "XS" },
            { value: "s", label: "S" },
            { value: "m", label: "M" },
            { value: "l", label: "L" },
            { value: "xl", label: "XL" },
          ],
        },
      ],
    },
    {
      id: "testicular-implants",
      category: "medical",
      name: "Contour Restoration Inserts™",
      model: "OET-TI-2",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_testicular_implants_v2.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_testicular_implants_v2.png",
          caption:
            "Contour Restoration Inserts™ — cosmetic silicone, display use only.",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_contour_restoration_inserts_xxxs_model_v1.png",
          caption:
            "Model fit — our specialists know how to highlight your best features, even when there isn't much to work with.",
        },
      ],
      tagline: "Look the part. Feel nothing.",
      description:
        "Lost something precious? These cosmetic replacements restore the outline — and absolutely nothing else. No hormones. No fertility. No sensation. Just a convincingly full profile for the man who wants to pretend he's still packing heat.",
      sizeOptions: [
        {
          id: "implant-size",
          label: "Implant size",
          options: [
            { value: "xxxs", label: "XXXS" },
            { value: "xxs", label: "XXS" },
            { value: "xs", label: "XS" },
            { value: "s", label: "S", soldOut: true },
            { value: "m", label: "M", soldOut: true },
            { value: "l", label: "L", soldOut: true },
          ],
        },
      ],
    },
    {
      id: "sterilizer",
      category: "self-defense",
      purchaseUrl: "../#story/62/read",
      name: "The Sterilizer™",
      model: "CBT-22120",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_sterilizer_device_v3.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_sterilizer_device_v3.png",
          caption:
            "Sterilizer™ CBT-22120 — angled prods, three-setting voltage selector",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_sterilizer_crosssection_voltage_graded_v3.png",
          caption:
            "Voltage-graded injury — LOW, MEDIUM, and HIGH, with cross-sections to show the devastating internal effects.",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_sterilizer_crosssection_voltage_graded_v2_schematic.png",
          caption:
            "Boring medical details - but very helpful for his urologist to understand the severity of his injuries after you've done what you need to keep yourself safe.",
        },
        // { path: "assets/over-easy/scenes/overeasy_catalog/overeasy_sterilizer_trade_show_demo_caption_v1.png", caption: "HIGH setting turns his nuts into mush before he finishes the waiver." },
      ],
      tagline: "One zap. Zero kids.",
      description:
        "The first personal taser engineered to fit exactly where he's most vulnerable. Angled prods and a snub-nose body slide between the legs; three power settings let you choose how permanently you remove him from the gene pool — from a month-long pause to a forever farewell.",
      features: [
        "Three voltage settings - YOU choose how much you reduce his sperm count!",
        "Angled prods for precise contact with the most productive regions of his testicles",
      ],
    },
    {
      id: "nutcracker",
      category: "self-defense",
      purchaseUrl: "../#story/62/read",
      name: "The Ballcracker™",
      model: "OET-BC-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_nutcracker_device_v2.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_nutcracker_device_v2.png",
          caption:
            "Ballcracker™ OET-BC-1 — brushed steel, ribbed grip, keychain-ready",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_ballcracker_crosssection_pneumatic_epididymis_v2_schematic.png",
          caption:
            "In-depth trauma mechanism - subtly crack him open by hand, or pop him instantly",
        },
      ],
      tagline: "Pocket-sized permanence.",
      description:
        "Brushed stainless pocket popper for the self-defense enthusiast on the go. Dismantle his family tree slowly and intentionally with the pointed end, or give him a quick ejection from the genepool with its pneumatic bolt. Keychain included.",
      features: [
        "Rubber grip for comfortable handling",
        "Keychain attachment for everyday carry",
      ],
    },
    {
      id: "bell-ringer",
      category: "self-defense",
      purchaseUrl: "../#story/62/read",
      name: "The BellRinger™",
      model: "OET-BR-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_bell_ringer_device_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_bell_ringer_device_v1.png",
          caption:
            "Small enough to fit dozens in your purse, ensuring you're never caught without a fresh BellRinger™.",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_bell_ringer_resonant_field_poster_realistic_v1.png",
          caption:
            "Wide range and depth of effect ensures the BellRinger™ can keep a whole room of men on their knees until deactivated.",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_bell_ringer_resonant_field_poster_vintage_v1.png",
          caption:
            "Vintage and modern product posters available for purchase upon request.",
        },
      ],
      tagline: "Really resonates with a lot of boys.",
      description:
        "Sleek palm-sized orb that emits focused subsonic pulses. With vibration frequency precisely tuned to the exact resonant frequency of testicular matter, one BellRinger can keep a whole room of men on their knees until deactivated. Useful for defending yourself from multiple male attackers at once, getting through long lines quickly, or just clearing some personal space for yourself on a crowded subway.",
      features: ["Warning: effects have not been tested on women!"],
    },
    {
      id: "studclamp",
      category: "discipline",
      purchaseUrl: "../#story/62/read",
      name: "StudClamp™",
      model: "OET-SC-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_studclamp_device_v2.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_studclamp_device_v2.png",
          caption:
            "StudClamp™ mobile app and compatible smart phone required for full functionality",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_gonadal_integrity_intact_studclamp_flattened_crosssection_v1.png",
          caption:
            "Artist's rendition of the cross-section of the subject during his successful StudClamp™ interrogation.",
        },
      ],
      tagline: "Squeeze it out of him.",
      description:
        "Matte-black precision clamp with polished steel disc pads and app-connected compression control. Perfect for extracting information and confessions from disobedient men.",
      sizeOptions: [
        {
          id: "pairing",
          label: "Configuration",
          options: [
            { value: "one", label: "One-nut" },
            { value: "two", label: "Two-nut" },
            {
              value: "three",
              label:
                "Three-nut — contact Over Easy directly (we'd really like to meet him!)",
              soldOut: true,
            },
          ],
        },
      ],
    },
    {
      id: "auto-milker",

      category: "medical",
      purchaseUrl: "../#story/20/read",
      name: "Auto-Milker™",
      model: "OET-AM-1",
      image:
        "assets/over-easy/scenes/school_bully/overeasy_auto_milker_device_v1.png",
      images: [
        {
          path: "assets/over-easy/scenes/school_bully/overeasy_auto_milker_device_v1.png",
          caption:
            "Auto-Milker™ OET-AM-1 — electrostim sleeve, scrotal compression, graduated collection vial",
        },
        {
          path: "assets/over-easy/automilker_in_use_tamara_v1.png",
          caption:
            "Dr. Tamara after a cumpletely successful extraction from an especially productive (and lucky!) patient.",
        },
        {
          path: "assets/over-easy/too_much.png",
          caption:
            "Warning: only licensed doctors may operate the Auto-Milker™ alone! Interns can be helpful, but their naive enthusiasm often has drastic consequences for patients' fertility.",
        },
      ],
      tagline: "When he says he's empty — prove him wrong.",
      description:
        "Clinical-grade semen extraction for when a donor misses the cup or claims he's already tapped out.Originally built for prisoner extractions and automated release scheduling, we've used our rigorous quality control process to ensure it's now safe for home and medical use! Ultrahigh electrostimulation plus precision compression make sure you wring out every last drop. Pleasure not guaranteed.",
      features: [
        "Vacuum-seal fit: rubber chamber adapts to anatomy on activation",
        "Electrostimulation contacts plus rhythmic scrotal compression ensure complete spermatic evacuation as fast as physically possible.",
        "Calibrated for institutional throughput",
        "Warning: Maximum erection length for the automilker is 11 inches. For larger erections, Over Easy recommends trimming him to fit.",
      ],
      sizeOptions: [
        {
          id: "sleeve-fit",
          label: "Sleeve fit",
          options: [
            { value: "micro", label: '1–3" erections (micropenis)' },
            { value: "below-avg", label: '3–5" erections (below average)' },
            { value: "average", label: '5–7" erections (average)' },
            {
              value: "above-avg",
              label: '7–9" erections (slightly above average)',
            },
            {
              value: "preference",
              label: '9–11" erections (standard female preference)',
            },
            {
              value: "valentina",
              label:
                "VALEN-10 AGI enabled ultra-intelligent adjustable model (NOT YET SAFE FOR PUBLIC RELEASE)",
            },
          ],
        },
      ],
    },
    {
      id: "boysnapper",
      category: "sex-toys",
      purchaseUrl: "../#story/48/read/3",
      name: "BoySnapper™ Scrotal Stretcher",
      model: "OET-BS-1",
      image: "assets/scenes/quality_control/ch02_boysnapper_device_v1.png",
      images: [
        {
          path: "assets/scenes/quality_control/ch02_boysnapper_device_v1.png",
          caption:
            "BoySnapper™ OET-BS-1 — twin steel plates, iris clamps, and app-controlled separation",
        },
      ],
      tagline: "Yank those gonads right out of him.",
      description:
        "For the woman who wants his most delicate anatomy pulled out, pinned down, and held at her mercy. Twin brushed-steel plates with synchronized iris clamps moor him at both ends while the companion app dials separation in precise increments. Testicular safety and continued attachment not guaranteed - read the manual thoroughly before use.",
      features: [
        "Bluetooth app for precise separation control",
        "Twin iris clamps ensure his most important bits won't slip out.",
        "Industrial motor rated for nearly unlimited torque, to stretch out the toughest of nutcords",
      ],
    },
    {
      id: "seedspray",
      category: "medical",
      purchaseUrl: "../#story/48/read/4",
      name: "SeedSpray™ Cavitation Nanobots",
      model: "OET-SS-1",
      image:
        "assets/over-easy/scenes/quality_control/overeasy_seedspray_device_v3.png",
      images: [
        {
          path: "assets/over-easy/scenes/quality_control/overeasy_seedspray_device_v3.png",
          caption:
            "SeedSpray™ OET-SS-1 — living silvery nanobot suspension, applicator tip, and graduated collection vials",
        },
        {
          path: "assets/over-easy/scenes/quality_control/overeasy_seedspray_nanobot_filled_testes_v1.png",
          caption:
            "After deployment: each gland packed full of SeedSpray™ colonies — subtle silver bulges under the tunica mean the bots have nested in every cubic millimeter and are ready to cavitate on command.",
        },
        {
          path: "assets/over-easy/scenes/quality_control/overeasy_seedspray_nanobot_cavitated_aftermath_v1.png",
          caption:
            "After the cavitation sequence: honeycomb pits, collapsed spongy parenchyma, and spent residue — nothing left worth collecting.",
        },
      ],
      tagline: "When his balls refuse to give you the pregnancy you deserve.",
      description:
        "Cutting edge cavitation technology can harvest concentrated samples from even the most recalcitrant donors. SeedSpray™ nanobots deploy directly into his testicles, avoiding the need for messy or pleasurable orgasms. They distribute themselves where his contributions are stored, and harvest ultra-dense semen samples through unpredictable detonations and cavitations. Testicular viability post-procedure not guaranteed.",
      features: [
        "Self-distributing nanobot suspension ensures every single semen cell is harvested, no matter how deeply they're hidden within his gonads",
        "Irregular cavitation rhythm keeps him guessing and leaking until the vial is full",
        "Graduated collection vials capture pure, undiluted samples, with upwards of 40 times the sperm count of a normal orgasm",
      ],
    },
    {
      id: "strapon",
      category: "sex-toys",
      purchaseUrl: "../#story/62/read",
      name: "'Selfish Bitch' Strap-On System",
      model: "OET-SB-PRO",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_strapon_device_v10.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_strapon_device_v10.png",
          caption:
            "Selfish Bitch™ - when you want to make him feel what you want, instead of what he wants.",
        },
        // {
        //   path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_strapon_selfish_bitch_andrea_lucas_scared_v2.png",
        //   caption: "Andrea models the harness; Lucas knows what's coming.",
        // },
      ],
      description:
        "With its dual-ended piezoreactive automechanical architecture, this strap-on lets you feel everything he feels when you're inside him. Osmium filled false balls hang below to pound his sensitive manhood to mush as you rearrange his guts, and the internal g-spot stimulator keeps you locked in and cumming through the whole ride instead of waiting to sit on his face afterwards.",
      features: [
        "Dual-ended: external shaft plus internal g-spot stimulator for wearer stability and pleasure",
        "Extra dense false testicles for heft and impact",
      ],
    },
    {
      id: "prickplug",
      category: "sex-toys",
      newArrival: true,
      purchaseUrl: "../#story/48/read/6",
      name: "The Prickplug™",
      model: "OET-PP-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_prickplug_device_v8.jpg",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_prickplug_device_v8.jpg",
          caption: "The Prickplug™ OET-PP-1 urethral cork",
        },
      ],
      tagline: "Easy on the way in, educational on the way out.",
      description:
        "For when he's going to finish before you're finished with him. The snubbed tip lets you work its way down the most stubborn urethras, and the firm lip prevents even unnaturally strong ejaculations from pushing it free.",
      sizeOptions: [
        {
          id: "length",
          label: "Length",
          options: [
            { value: "4", label: '4"' },
            { value: "6", label: '6"' },
            { value: "8", label: '8"' },
          ],
        },
        {
          id: "width",
          label: "Width",
          options: [
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "wide", label: "Wide" },
            { value: "extra-wide", label: "Extra wide" },
          ],
        },
      ],
    },
    {
      id: "invertcage",
      category: "sex-toys",
      purchaseUrl: "../#story/49/read",
      name: "CockCrusher™ Inverted Chastity Cage",
      model: "OET-IC-XS",
      image:
        "assets/over-easy/scenes/bereavement_counseling/overeasy_invertcage_device_v12_no_box_inversion.png",
      images: [
        {
          path: "assets/over-easy/scenes/bereavement_counseling/overeasy_invertcage_device_v12_no_box_inversion.png",
        },
      ],
      tagline: "He doesn't need all that length.",
      description:
        "For the woman who's tired of pointless erections cluttering up his day. The CockCrusher™ cage sits fully flush against him, tamping down even the sllightest erection. If you want to shrink his penis permanently, ask our sales rep about the inversion attachment!",
      features: [
        "With inversion attachment, OverEasy guarantees permanent reduction of at least an inch of penis length",
        "Warning: prolonged wear may have irreversibly deleterious effects on erectile function.",
      ],
      sizeOptions: [
        {
          id: "cage-size",
          label: "Cage size",
          options: [
            {
              value: "xxs",
              label: 'xxs (for 1.5-2.5" erections)',
            },
            {
              value: "xs",
              label: 'xs (for 2.5-3.5" erections)',
            },
            {
              value: "s",
              label: 's (for 3.5-5" erections)',
            },
            {
              value: "n/a",
              label:
                "Larger sizes not supported - OverEasy does not support caging real men",
              disabled: true,
            },
          ],
        },
      ],
    },
    {
      id: "reactive-buttplug",
      category: "sex-toys",
      purchaseUrl: "../#story/13/read",
      name: "'Broken Boy' Reactive Prostate Plug™",
      model: "OET-RPP-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_reactive_prostate_plug_device_v1.png",
      tagline: "Break him. Plug him. Make him cum the hard way.",
      description:
        "Not your normal plug. Over Easy's reactive architecture reads his resistance and answers it — expanding, contracting, thrusting, and finding his sensitive little love button whether he cooperates or not. The harder he tries to push it out, the harder it pushes in. Trained for hands-free control while you watch him squirm and leak.",
      features: [
        "Telescopic segmented shaft adapts in real time to the shape of his asshole",
        "Reactive mode doubles thrust and prostatic pressure when he resists",
        "Rhythm breaks, speeds up, and slows down to keep him guessing and leaking semen",
      ],
    },
    {
      id: "fail-safe-cocksleeve",
      category: "discipline",
      purchaseUrl: "../#story/13/read",
      name: "Last Shot™ Disciplinary Milker / Elastrator",
      model: "OET-FSM-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_fail_safe_cocksleeve_device_v5.png",
      tagline: "A lesson he won't forget.",
      description:
        "Tired of your pathetic prejacing sub staining your nice boots? Want to train him to actually prioritize your pleasure? With the Last Shot™ Disciplinary Milker / Elastrator, you can guarantee he'll either learn to last, or cum his last. The default disciplinary duration is one hour (the average real normal man's time to ejaculation); to configure longer durations, consult the manual.",
    },
    {
      id: "ball-cuff",
      category: "sex-toys",
      purchaseUrl: "../#story/62/read",
      name: "'Choking Bull' Ball Cuff™",
      model: "OET-BCF-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_ball_cuff_device_v2.png",
      tagline: "Streeeeeeeetch him out!",
      description:
        "Thick rubber ring made of ultra-dense silicone composite, designed to keep him packaged up nice and tight for your pleasure.",
    },
    {
      id: "ball-anvil",
      category: "sex-toys",
      purchaseUrl: "../#story/62/read",
      name: "Ball Anvil™",
      model: "OET-BA-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_ball_anvil_device_v1.png",
      description:
        "For the woman who wants to forge a new connection with her man and hammer home who's in charge. Our commercial Ball Anvil™ upgrades the popular open-source design into injection-molded black plastic with twin oval wells — sized so his fragile lumps of ore have enough room to spread flat between your cheeks, but are still kept in place so he can't escape the points beneath.",
    },
    {
      id: "luna-identity-arm",
      category: "discipline",
      purchaseUrl: "../#story/62/read",
      name: "Luna™ Identity Arm",
      model: "OET-LIA-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_luna_identity_arm_scanner_mode_v2.png",
      images: [
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_luna_identity_arm_scanner_mode_v2.png",
          caption: "Non-invasive ultra-fast female identification mode",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_luna_identity_arm_audit_mode_v4.png",
          caption: "Thorough, secure and reliable male identification mode",
        },
        {
          path: "assets/over-easy/scenes/andrea_and_lucas/overeasy_luna_identity_arm_audit_crosssection_clinical_v3.png",
          caption:
            "Demonstration of the internal testicular cross-section after a particularly thorough identity audit. Luna's left him with just enough nutmeat intact that he'll be able to recover his fertility. Eventually.",
        },
      ],
      tagline: "Safety ensured.",
      description:
        "Wall-mounted access control for spaces that cannot afford ambiguity. Luna's built-in AI greets women with a discreet vulva scanner. Male entrants will be audited appropriately. No matter whether Luna can tell his identity with a single squeeze, or requires a more invasive internal testicular audit, she'll guarantee he is who he says he is.",
      features: [
        "Articulated arm allows verification on groins of all sizes and heights",
        "Female identification mode: sub-second identity retrieval, minimally invasive",
        "Male identification mode: six-fingered articulated grip, carbon nanofiber auditing needle, and cauterization laser ensure a full testicular audit for your organization's safety",
        "On-board Luna™ AI voice assistant manages credentials, clearance tiers, and uncomfortable follow-up questions",
        "Reconfigures from vaginal scanner to testicular auditor in under two seconds",
      ],
    },
    {
      id: "garlic-press",
      category: "kitchen-gadgets",
      name: "Garlic Press",
      model: "OET-GP-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_garlic_press_v1.png",
      description:
        "Besides pressing garlic, this handy press is great whenever you need to extrude something in the kitchen into a uniform mush.",
    },
    {
      id: "microplane",
      category: "kitchen-gadgets",
      name: "Microplane",
      model: "OET-MP-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_microplane_v1.png",
      description:
        "With its ultra-fine grit and carbon-steel construction, this microplane can turn cheese, vegetables, or even meat into the finest of shavings.",
    },
    {
      id: "dual-egg-slicer",
      category: "kitchen-gadgets",
      name: "Dual Egg Slicer",
      model: "OET-DES-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_dual_egg_slicer_v1.png",
      description:
        "Great for egg salad. Double wide design allows you to slice those eggs twice as fast!",
    },
    {
      id: "olive-pitter",
      category: "kitchen-gadgets",
      name: "Olive Pitter",
      model: "OET-OP-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_olive_pitter_v2.png",
      description:
        "Instantly pops the hard center out of cherries, olives, or even plums.",
    },
    {
      id: "meat-tenderizer",
      category: "kitchen-gadgets",
      name: "Meat Tenderizer",
      model: "OET-MT-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_meat_tenderizer_v2.png",
      description: "A few good whacks and even stubborn meat gives way.",
    },
    {
      id: "citrus-reamer",
      category: "kitchen-gadgets",
      name: "Citrus Reamer",
      model: "OET-CR-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_citrus_reamer_v1.png",
      description:
        "Simply half your desired fruit and use our patented reamer to extract every last drop of juice.",
    },
    {
      id: "at-home-vasectomy-circumcision-class",
      category: "skill-training",
      name: "At-Home Vasectomy & Circumcision Skill Class",
      model: "OET-ST-VC-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_at_home_vasectomy_circumcision_class_v1.png",
      tagline: "Take him off the market from your own kitchen table.",
      description:
        "Medical degrees are expensive, and a huge hassle. Doctors insist they are the only ones who can do even the simplest of procedures, then charge an arm and a leg for their bills.Shouldn't there be an easy way? With OverEasy's hands-on SkillUp class, we provide you with experienced instructors and an endless supply of practice materials so you can take control of your own home life and learn how to disconnect his little babymakers for good.",
    },
    {
      id: "self-defense-skill-class",
      category: "skill-training",
      name: "Self Defense Skill Class",
      model: "OET-ST-SD-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_self_defense_skill_class_v1.png",
      tagline: "Get your money's worth.",
      description:
        "Over Easy's certified self-defense curriculum teaches you to protect yourself — and make every lesson count when someone needs a very direct reminder of where he's vulnerable. Reflex drills, boundary-setting techniques, and below-the-belt precision that leaves a permanent impression.",
      features: [
        "Twelve-week progressive video course",
        "Partner drills for knees, elbows, and targeted strikes",
        "Graduation certificate suitable for framing",
      ],
    },
    {
      id: "michelin-star-cooking-class",
      category: "skill-training",
      name: "Michelin Star Cooking Class",
      model: "OET-ST-MC-1",
      image:
        "assets/over-easy/scenes/overeasy_catalog/overeasy_michelin_star_cooking_class_v1.png",
      tagline: "Plate him like a professional.",
      description:
        "Elevate your kitchen game with techniques from Michelin-trained chefs — knife skills, precise trimming, and how to reduce stubborn ingredients to their essential parts. Perfect for the hostess who wants dinner to end with nothing left on his plate.",
      features: [
        "Chef-led modules on filleting, deboning, and reduction",
        "Recipe cards for five-course tasting menus",
        "Branded apron and tasting spoon included",
      ],
    },
    {
      id: "male-containment-chip",
      category: "discipline",
      purchaseUrl: "../#story/31/read",
      name: "Male Containment Chip™",
      model: "OET-MC-1",
      image:
        "assets/over-easy/scenes/andrea_and_lucas/overeasy_male_containment_chip_remote_device_v1.png",
      tagline:
        "For the corporate manager who needs to keep male and half-male employees in line.",
      description:
        "Corporate discipline for the male employee who kept a testicle and still cannot behave. A microchip implanted deep in the surviving gland ensures he'll feel it around the clock, and the five graduated correction levels let you adjust his behavior with anything from a quick reminder to a sperm-slaughtering incineration.",
      features: [
        "Sub-dermal implant — company property, recovered on termination",
        "Manager remote: levels 1–5 disciplinary burn and scar settings",
        "Installed and uninstalled (upon employee's termination) by a certified OverEasy technician",
        "Level 5 is reserved for serious infractions — use with moderation if long-term disciplinary procedures are desired!",
      ],
    },
  ],
};
