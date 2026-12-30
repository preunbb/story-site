var ANDREA_LUCAS_PURCHASE_PARTS = [
  {
    part: 1,
    kofiUrl: "https://ko-fi.com/s/edb2b8eaa5",
    amazonUrl: "https://www.amazon.com/dp/B0GJTZSS1D",
    kofiLabel: "Buy part 1 for $5.99 on Ko-Fi!",
    amazonLabel: "Buy part 1 for $7.99 on Amazon!",
  },
  {
    part: 2,
    kofiUrl: "https://ko-fi.com/s/6e786316fd",
    amazonUrl: "https://www.amazon.com/dp/B0H7Q3LLRC",
    kofiLabel: "Buy part 2 for $7.99 on Ko-Fi!",
    amazonLabel: "Buy part 2 for $9.99 on Amazon!",
  },
];

/** Combined Full Pair Edition. Sold separately from the two serial parts. */
var ANDREA_LUCAS_FULL_PAIR_KOFI_URL = "https://ko-fi.com/s/cddb5741c1";

/** Shared Ko-fi / Amazon links for story #49 preview + password-gated full. */
var BEREAVEMENT_PURCHASE_PARTS = [
  {
    part: 1,
    kofiUrl: "https://ko-fi.com/s/ada3de9443",
    amazonUrl: "https://www.amazon.com/dp/B0HKSVK3ZJ",
    kofiLabel: "Buy for $3.99 on Ko-fi",
    amazonLabel: "Buy for $4.99 on Amazon",
  },
];

/**
 * Password-gated complete novel. Not listed in the stories grid — opened via
 * "View Full Story" on Andrea and Lucas (#story/andrea-lucas-full/read).
 */
window.DATA_ANDREA_LUCAS_FULL = {
  id: "andrea-lucas-full",
  title: "Andrea and Lucas",
  cover: "assets/covers/andrea_and_lucas.png",
  chapterShares: [
    {
      chapter: 9,
      cover: "assets/covers/andrea_and_lucas_part_2_cover_eve_abby_kay_v1.png",
      title: "Andrea and Lucas — Chapter 8: Cherry Pop!",
    },
  ],
  access: "password",
  storyCiphertext: "assets/stories/andrea-and-lucas.enc.json",
  passwordGateHash:
    "cca1173d9083b337f1c1fa11fa6385b93b3cbe2339aec8133e4e7090a4f86370",
  passwordGateDomain: "story-site:andrea-lucas:gate:",
  passwordKeyDomain: "story-site:andrea-lucas:key:",
  passwordHint:
    "The password is the first word of chapter 7 followed by the first word of chapter 23. All lowercase, no spaces or punctuation.",
  purchaseParts: ANDREA_LUCAS_PURCHASE_PARTS,
  series: { id: "andrea-lucas", order: 0 },
  /** Catalog card opened by the reader "Details" link. */
  detailsStoryId: 62,
  catalogHidden: true,
};

/**
 * Password-gated full Bereavement Counseling manuscript. Opened via
 * "View full story (password)" / "Read full story" on story #49
 * (#story/bereavement-full/read). Plaintext lives only in dist/ (gitignored)
 * and the encrypted asset below.
 */
window.DATA_BEREAVEMENT_FULL = {
  id: "bereavement-full",
  title: "Bereavement Counseling",
  cover: "assets/covers/bereavement.png",
  access: "password",
  available: true,
  storyCiphertext: "assets/stories/bereavement-counseling.enc.json",
  passwordGateHash:
    "734f58260d6a716777b67d48e80ff7db0a513d6bf7096e6b4061b3bad4901d48",
  passwordGateDomain: "story-site:bereavement-counseling:gate:",
  passwordKeyDomain: "story-site:bereavement-counseling:key:",
  /** Short tip shown above the password field. */
  passwordHint: "Enter the password included with your copy of this story.",
  purchaseParts: BEREAVEMENT_PURCHASE_PARTS,
  detailsStoryId: 49,
  catalogHidden: true,
};

window.DATA_STORIES = [
  {
    id: 1,
    order: 610,
    wordCount: 24268,
    title: "Three Strikes",
    summary:
      "A college senior has an unusually blessed anatomy and a very demanding swim coach. She insists on some minor modifications to improve his speed, which he politely declines. She enlists three eager assistants to help change his mind: a Goth, a cheerleader, and an science wiz. Sam does his best to keep all of his blessings safe from the girls, but it's not easy, and all three girls make some very convincing arguments.",
    cover: "assets/covers/three_strikes.jpg",
    amazonUrl: "https://www.amazon.com/dp/B0GXQL879M/",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTX9nnN1Igz0Nvpk3kpY6rjkJ26Lz5diQpx6G77hbuwGDXZ03x-aUrf7ni0nQv1hx1QzQ7X4ClVoUuR/pub",
    characterIds: [
      "sam",
      "joan_white",
      "james_ex",
      "jenny",
      "michelle",
      "stephanie",
      "karen",
      "richard_stepson",
      "cathy",
      "amy",
      "allan",
    ],
    state: 2,
    brutalityRating: 5,
    scenes: [
      {
        path: "assets/scenes/three_strikes/coach_joan_office_threat_v5_college.png",
        caption: "Coach Joan lays out the deal in her office.",
      },
      {
        path: "assets/scenes/three_strikes/jenny_portables_left_ball_stomp_v1.png",
        caption:
          "Strike one — Jenny's heel finds Sam's left nut behind the portables.",
      },
      {
        path: "assets/scenes/three_strikes/michelle_cheer_kick_three_bulges_v4.png",
        caption:
          "Michelle's sneaker connects with the middle of Sam's three bulges.",
      },
      {
        path: "assets/scenes/three_strikes/cathy_allan_utility_closet_knees_v1.png",
        caption:
          "Cathy conducts her semen extraction experiment after Allan's year of denial.",
      },
      {
        path: "assets/scenes/three_strikes/amy_nurse_garret_aftermath_v2.png",
        caption:
          "Nurse Amy reminisces on the unnecessary surgery she gave her ex-boyfriend Garret.",
      },
      {
        path: "assets/scenes/three_strikes/epilogue_joan_pool_billy_crush_v2_softer.png",
        caption:
          "Epilogue — Joan forcibly helps Billy become more hydrodynamic, in front of the whole class.",
      },
    ],
  },
  {
    id: 2,
    order: 280,
    wordCount: 7778,
    title: "Castration Anxiety",
    summary:
      "Jeremy's having the weirdest, most painful nightmares. He's desperately hoping his therapist can help him figure things out.",
    cover: "assets/covers/castration_anxiety.jpg",
    amazonUrl:
      "https://www.amazon.com/Castration-Anxiety-Preun-BB-ebook/dp/B07WS1GD4N",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSzHrCQAe11KrCIyKxKmcF8imQnqjwi7cZ1QrmwuRtG80z9bJTo9REehUUBpbFKFoOvpPpWL4Vd_dVy/pub",
    characterIds: ["jeremy", "karen"],
    state: 2,
    brutalityRating: 3,
    scenes: [
      {
        path: "assets/scenes/castration_anxiety/scene_amazon_v5_dagger_triumph.jpg",
        caption:
          "Jeremy's nightmares begin. His day to day life is boring and safe - but at night, Kali's cult destroys his manhood.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_first_knee_v6_coffee_table_crop.jpg",
        caption:
          "His first session with Karen. Nudity is not optional; his continued testicular health is.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_compression_v4_karen_foreground_smirk.jpg",
        caption:
          "Standard castration anxiety treatment: Rapid testicle compressions.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_soccer_v3_foot_on_shoulder.jpg",
        caption:
          "The nightmare continues with his nightly neutering at the hands of the soccer team. When he wakes up, he realizes his nightmarish shrinkage is horribly real.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_burdizzo_v5_pre_horror.png",
        caption:
          "Karen introduces Jeremy to the next phase of treatment. The burdizzo is just for roleplay...right?",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_ruined_orgasm_v3_hollow_aftermath.jpg",
        caption:
          "She promised him the blowjob he'd been imagining for months. He didn't last long enough to find out. She makes a quick note on her chart.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_rupture_v3_no_restraints.jpg",
        caption:
          "The moment the role-play stops being role-play. 'OH MY GOD OH MY GOD! THAT WASN'T SUPPOSED TO HAPPEN!'",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_final_castration_v2_softer.jpg",
        caption:
          "Final session. The misdiagnosis corrected, the cure completed, and the therapist coming down from her very first orgasm.",
      },
      {
        path: "assets/scenes/castration_anxiety/scene_eunuch_v1_desk_diagnosis.jpg",
        caption:
          "He came back for a testosterone prescription. Karen, polite and patient, explains why he won't be getting one.",
      },
    ],
  },
  {
    id: 4,
    order: 230,
    wordCount: 1070,
    title: "A Day in the Life of a Dominatrix",
    summary: "A brief glimpse into Jenny's busy life.",
    cover: "assets/covers/a_day_in_the_life_of_a_dominatrix.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQljJeCPYRaaZ6RaxaIlNjYz-fh-yNNsoYER75eHB32UKFAUPSQ4rQ-ovd4q6K6Rvu_x_ZsS7Hz_S_q/pub",
    characterIds: ["jenny"],
    state: 2,
    brutalityRating: 2,
  },
  {
    id: 5,
    order: 530,
    wordCount: 4649,
    title: "The Ballbusting Arena 1: Battle Royale",
    summary:
      "Britt has her first day in the ring. Published on Amazon as part of a collection.",
    cover: "assets/covers/the_ballbusting_arena_1_battle_royale.jpg",
    amazonUrl:
      "https://www.amazon.com/Ballbusted-Castrated-Arena-Underground-Fighting-ebook/dp/B07X7J6GX8",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSojiHfPqWzU0OQi8Wxk1VCumujyMGPp49uIacSdo4yW96lOXu9tuLYCr1BGX1CbLOkSKDjIbar04bz/pub",
    characterIds: [
      "britt",
      "emma",
      "vivian",
      "sofia",
      "dan",
      "venn",
      "roger",
      "paul",
    ],
    state: 2,
    series: { id: "ballbusting-arena", order: 1 },
    brutalityRating: 5,
    hideScenes: true,
    scenes: [
      {
        path: "assets/scenes/arena_1/scene_britt_debut_knee_v4_art_tableau.jpg",
        caption:
          "Britt’s innocent flirt snaps shut — her debut knee drives home against Dan while he’s still too hypnotized to guard.",
      },
      {
        path: "assets/scenes/arena_1/scene_dan_reeling_team_pause_v1.jpg",
        caption:
          "Dan wrecked on the mat — Sofia looming while Britt leans in close, deciding how merciful the night’s going to be.",
      },
      {
        path: "assets/scenes/arena_1/scene_pole_charge_four_carry_v2.jpg",
        caption:
          "The pole routine — Emma, Sofia, Vivian, and Britt haul Paul into momentum, crowd roaring as steel waits dead ahead.",
      },
      {
        path: "assets/scenes/arena_1/scene_britt_finishing_strike_v3.jpg",
        caption:
          "Dan’s cheap shot earns him nothing — Britt finishes his last nut under the lights while the crowd loses its mind.",
      },
      {
        path: "assets/scenes/arena_1/scene_britt_flirt_before_strike_v1_portrait.jpg",
        caption:
          "Innocent smile and hands on her shoulders—seconds before the debut knee; his face already knows.",
      },
      {
        path: "assets/scenes/arena_1/scene_britt_clinch_knee_pads_metaphor_v1.jpg",
        caption:
          "Padded-gym parallel to the arena clinch: the same upward knee rhythm, filmed as safe sports photography.",
      },
      {
        path: "assets/scenes/arena_1/scene_arena_first_pop_plum_allegory_v1.jpg",
        caption:
          "Allegory: one soft thing bursts under her heel like the first testicle under Sofia’s knee—Britt watches the spray.",
      },
    ],
  },
  {
    id: 6,
    order: 240,
    wordCount: 2265,
    title: "A Healthy Relationship",
    summary:
      "Rachel finally has a boyfriend who shares her kink. They try some roleplay in a physics lecture. Published on Amazon as 'Busted under the Desk'.",
    cover: "assets/covers/a_healthy_relationship_photoreal_keep_v1.png",
    amazonUrl:
      "https://www.amazon.com/Three-Ballbusting-Short-Stories-Castrated-ebook/dp/B07X3LZJ55",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRdLRm7RS8Ii9xyQ7GzfNSKP0O4AtgAs3cvpnYy9QAaPEQoThTi81fPpgCS7SgGrfDw7qsIq72rCdgL/pub",
    characterIds: ["rachel", "greg"],
    state: 2,
    brutalityRating: 3,
  },
  {
    id: 7,
    order: 250,
    wordCount: 2364,
    title: "A Painful Train Ride",
    summary:
      "William's private train compartment is invaded by two women—Elara and Goddess Alexa.",
    cover: "assets/covers/a_painful_train_ride.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTEnKFYNOWrlGqbFyMl3vHj7MyzTf4vJt4x_mLLEBSDlm5sr7vNbd_L86XFhXJbErYtvFzZmNyHjXs0/pub",
    characterIds: ["william", "elara", "alexa"],
    state: 2,
    brutalityRating: 3,
  },
  {
    id: 8,
    order: 300,
    wordCount: 5092,
    brutalityRating: 3,
    title: "Club Fight",
    summary:
      "Dennis's boxing time runs into Serena's self-defense class. Tensions rise; he and Erica agree to settle it in the ring.",
    cover: "assets/covers/club_fight.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSrwbxvPy_ir_0ggOvgKWjAnKhgRzCtKsErNxLGWNmSdZkHtq6H8XTlR4UwXHpAnyM1f70CtaDpEQca/pub",
    characterIds: ["dennis", "serena", "erica", "kayleigh"],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/club_fight/scene1_serena_knee_strike_v2_realistic.png",
        caption:
          "Serena's knee finds Dennis's groin during the self-defense demo.",
      },
      {
        path: "assets/scenes/club_fight/scene2_erica_heel_breaks_cup_v2_topless.png",
        caption:
          "Erica feels Dennis' cup give way between her toes - and realizes he isn't wearing one!",
      },
      {
        path: "assets/scenes/club_fight/scene3_erica_flashback_ex_v4_knee.png",
        caption: "Erica drifts into a flashback of her ex.",
      },
      {
        path: "assets/scenes/club_fight/scene4_erica_final_stomp_splish_v1.png",
        caption: "Erica's final stomp; the squelch is unmistakable.",
      },
      {
        path: "assets/scenes/club_fight/scene5_dennis_last_load_v1.png",
        caption: "Dennis's last load, milked from the wreckage.",
      },
    ],
  },
  {
    id: 9,
    order: 310,
    wordCount: 1896,
    brutalityRating: 3,
    title: "Commitment",
    summary:
      "He's finally ready to give her what she's always wanted. She has the tools ready.",
    cover: "assets/covers/commitment.jpg",
    subtitle: "Published on Amazon as 'Dating a Serial Castratrix'.",
    amazonUrl:
      "https://www.amazon.com/Dating-Serial-Castratrix-Commitment-Relationship-ebook/dp/B07X2KSMT9",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRBtxHqI60ZsJNbBJl43GiOkLyCoN5n8Fm-lXK2qsrM_KHt0ZZkxiIYr_os0aOmTzWj7NvzgP_ykUXn/pub",
    characterIds: [],
    state: 2,
  },
  {
    id: 10,
    order: 570,
    wordCount: 7935,
    brutalityRating: 4,
    title: "The Ballbusting Arena 5: First Times",
    summary:
      "Brian watches Vanessa fight while Emma, Vivian, and Natalie join him in the stands. They swap stories about the past.",
    cover: "assets/covers/the_ballbusting_arena_5_first_times.jpg",
    amazonUrl: "https://www.amazon.com/dp/B0GZ4YQ7YW",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTjujZsLMuA-lmgM6LPeed-X_FQ0STwNWLaRBQ1qRycmkdFK0UdNBVhJu7s1uA3tOWT5gXqZss0j0M7/pub",
    characterIds: ["brian", "emma", "vivian", "natalie", "vanessa", "david"],
    state: 2,
    series: { id: "ballbusting-arena", order: 5 },
    hideScenes: true,
  },
  {
    id: 11,
    order: 260,
    wordCount: 5691,
    brutalityRating: 5,
    title: "Melody's First Time",
    summary:
      "Melody works with her study buddies to learn some valuable lessons about male anatomy, and how it fails to maintain physical integrity beneath intense pressure.",
    cover: "assets/covers/melodys_first_time.jpg",
    amazonUrl:
      "https://www.amazon.com/Ballbusted-Girl-Next-Door-Melodys-ebook/dp/B07WW4WY5Q",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQ4BV7uLAAfS57qXcqPU3km0k7kepW1TLwBZFvwB4KWX0kE1fv9EJEnL2e6VfZHhXCAHRTbY7Qo_mrf/pub",
    characterIds: ["melody", "richard", "nathan", "tommy"],
    state: 2,
    series: { id: "melody-adventures", order: 4 },
  },
  {
    id: 12,
    order: 440,
    wordCount: 2872,
    brutalityRating: 4,
    title: "One Night Stand",
    summary:
      "Emma picks Simon up at a bar and takes him home. She ties him to her bed. She has a fantasy she wants him to play along with.",
    cover: "assets/covers/one_night_stand.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQcNjbN4-u-A0mrr_00UfsUmYpGfi6UMU5xvD4CprYwOpTTsllqdXqFeuaXhxs79B9B0m2xOQq1JTOV/pub",
    characterIds: ["emma", "simon"],
    state: 2,
  },
  {
    id: 13,
    order: 350,
    wordCount: 5060,
    brutalityRating: 3,
    title: "Her Proposal",
    summary:
      "Jenny offers to marry Sanjay if he passes a test. He has to last an hour without cumming while she uses some of Cathy's inventions.",
    cover: "assets/covers/her_proposal.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRDqTNNakRk5cGuVVralHxnIVKjNJPYgMqpFHmFl69jqp6MIRxxsVJqAvwvU4ARWjojZX5GMwNrpDqt/pub",
    characterIds: ["jenny", "sanjay"],
    state: 2,
  },
  {
    id: 15,
    order: 540,
    wordCount: 3758,
    brutalityRating: 3,
    title: "The Ballbusting Arena 2: Sofia's Choice",
    summary:
      "Daniel steps into the arena for the first time. His fiancée Vanessa said one fight would be enough. His opponent is Sofia.",
    cover: "assets/covers/the_ballbusting_arena_2_sofias_choice.jpg",
    amazonUrl:
      "https://www.amazon.com/More-Tales-Ballbusting-Arena-Sofias-ebook",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vR7Gp9vmryuAt6xjGtyu4gtdF7LfwnMLxRaVJ59bgU3MCcC1c4rG-515FzV-2D6bJShjjMA56kiB5Lw/pub",
    characterIds: ["sofia", "daniel", "vanessa"],
    hideScenes: true,
    scenes: [
      {
        path: "assets/scenes/arena_2_sofias_choice/arena2_opening_knees_v2_athletic.png",
        caption:
          "Sofia folds his defense—after the first solid shot between the legs, the rapid knees turn his legs to jelly and the arena noise fades to static.",
      },
      {
        path: "assets/scenes/arena_2_sofias_choice/arena2_taunt_whisper_v2_faces.png",
        caption:
          "Death-grip intimacy: she holds him like a lover while she maps his breaking point with her hand, tears on his face and ice in her eyes.",
      },
      {
        path: "assets/scenes/arena_2_sofias_choice/arena2_victory_standing_v3.png",
        caption:
          "The crowd gets their spectacle: Sofia on her feet, flushed and satisfied, Daniel wrecked on the canvas—still conscious enough to know what's left.",
      },
      {
        path: "assets/scenes/arena_2_sofias_choice/arena2_heel_finisher_v1.png",
        caption:
          "One last stomp under the lights—no mercy in the silhouette, just the Ice Queen proving she can be theatrical when she wants to.",
      },
      {
        path: "assets/scenes/arena_2_sofias_choice/arena2_vanessa_bleachers_v1.png",
        caption:
          "While Daniel goes under on the mat, Vanessa already has her evening framed the way she likes it—crowd, spotlight, and a new plus-one in the cheap seats.",
      },
    ],
    state: 2,
    series: { id: "ballbusting-arena", order: 2 },
  },
  {
    id: 14,
    order: 550,
    wordCount: 6156,
    title: "The Ballbusting Arena 3: Retired",
    summary:
      "Fiona takes Brad to her old arena for a VIP night. Club rules apply; they watch Sofia and Amy in the ring. Published on Amazon as part of a collection.",
    cover: "assets/covers/the_ballbusting_arena_3_retired.jpg",
    amazonUrl:
      "https://www.amazon.com/Ballbusted-Castrated-Arena-Underground-Fighting-ebook/dp/B07X7J6GX8",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTcqX8xNsk5-s2a3en4zTxx3kZH1C43BY8KS84j1g8xBuJJpBMrKdqyglbLM037nRFyYcDbNsTC7bZT/pub",
    characterIds: ["fiona", "brad", "sofia", "amy", "wesley"],
    state: 2,
    series: { id: "ballbusting-arena", order: 3 },
    hideScenes: true,
    scenes: [
      {
        path: "assets/scenes/arena_3/sofia_uppercut_opening_v2.jpg",
        caption:
          "Sofia drops to her knees and drives an uppercut between her opponent's legs—first fluff, then fight.",
      },
      {
        path: "assets/scenes/arena_3/sofia_first_pop_collapse_v2.jpg",
        caption:
          "First pop of the night: her arm sinks in deep, the skinny fighter folds, and the crowd roars.",
      },
      {
        path: "assets/scenes/arena_3/amy_wesley_denial_thumb_crunch_v2.jpg",
        caption:
          "Amy strokes him to the edge, then buries her thumbs—denied release turns to white-hot nut pain.",
      },
      {
        path: "assets/scenes/arena_3/parallel_kicks_amy_fiona_v2.jpg",
        caption:
          "The same beat in two places: Amy's foot drives Wesley's nuts to his pelvis as, overhead, Fiona mirrors the technique on Brad.",
      },
      {
        path: "assets/scenes/arena_3/wesley_rope_garrote_sendoff_v2.jpg",
        caption:
          "Amy loops the ring rope around his last cord, strokes him toward a finale the audience demands, then pulls.",
      },
      {
        path: "assets/scenes/arena_3/fiona_brad_last_nut_splut_v2.jpg",
        caption:
          "\"The eunuchs never tell on us\"—Fiona's grip tightens on what's left of Brad while the show goes on below.",
      },
    ],
  },
  {
    id: 16,
    order: 560,
    wordCount: 4341,
    brutalityRating: 4,
    title: "The Ballbusting Arena 4: Last Minute",
    summary:
      "Another night at the arena—and something comes together at the last minute.",
    cover: "assets/covers/the_ballbusting_arena_4_last_minute.jpg",
    amazonUrl:
      "https://www.amazon.com/More-Tales-Ballbusting-Arena-Sofias-ebook",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQElbm2mgIE8cMQBYsl6w7dHU8J2ff2dr26g35LDwdZF5eeWDvBMNL0B4ZYOcDRyE6_Ij9FMEDDHlPj/pub",
    characterIds: ["brian", "vanessa", "sofia"],
    hideScenes: true,
    scenes: [
      {
        path: "assets/scenes/arena_4/brian_hypnotized_by_ring_v3.png",
        caption:
          "Brian can’t look away — terror and arousal braided together as the card rolls on.",
      },
      {
        path: "assets/scenes/arena_4/sofia_stomp_action_v2_silhouette.png",
        caption:
          "The replay in his head: Sofia’s heel, the wet splat only he hears in imagination.",
      },
      {
        path: "assets/scenes/arena_4/vanessa_stopwatch_beside_seat_v4.png",
        caption:
          "Two minutes — and Vanessa’s grin says the stakes are arena-real, not pillow talk.",
      },
      {
        path: "assets/scenes/arena_4/sofia_victory_foot_press_v4.png",
        caption:
          "The fight on the mat keeps playing out while she explains how toys get played with here.",
      },
      {
        path: "assets/scenes/arena_4/brian_doubled_agony_stand_v2.png",
        caption:
          "He takes himself to the brink the only way he knows: thumbs where she showed him.",
      },
      {
        path: "assets/scenes/arena_4/vanessa_brian_aftermath_embrace_v3.png",
        caption:
          "After the timers and knees, tenderness with teeth — sidepiece learns what she did to her ex.",
      },
    ],
    state: 2,
    series: { id: "ballbusting-arena", order: 4 },
  },
  {
    id: 17,
    order: 600,
    wordCount: 3311,
    brutalityRating: 3,
    title: "The Internship",
    summary:
      "Nikita is an intern and personal assistant to her married boss, Mr. Wester. She has some very unusual fantasies. He accidentally discovers the erotica she reads.",
    cover: "assets/covers/the_internship_cover_v11.jpg",
    amazonUrl:
      "https://www.amazon.com/Three-Ballbusting-Short-Stories-Castrated-ebook/dp/B07X3LZJ55",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQ545UIUPL8gg4x5HktS2dIPyQxj4jsIdxM9UYo-ipTOLGsFnu5vdwTovMBPGVvdrJd602APzJ6qZjC/pub",
    characterIds: ["nikita", "cole"],
    scenes: [
      {
        path: "assets/scenes/the_internship/scene_office_nikita_cole_v3_painterly.png",
        caption:
          "Late night in the office — Nikita flushed and eager, Cole nervous but willing; lap discreetly obscured.",
      },
    ],
    state: 2,
  },
  {
    id: 18,
    order: 580,
    wordCount: 1849,
    brutalityRating: 3,
    title: "The Cult",
    summary:
      "Sam wakes up tied to an altar in the dark. His girlfriend Maria is there—and so is a goddess named Poly and her acolytes.",
    cover: "assets/covers/the_cult.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTt0TRq1kLbyrUtvvw1s5rH-bDx9X6hSiu_1ybmn1vKmdz-7fQ5xuwSAAdQwFSUDtZ5cuhMZWAe5Yfd/pub",
    characterIds: ["poly", "robin"],
    state: 2,
  },
  {
    id: 19,
    order: 520,
    wordCount: 13749,
    title: "The Amazon's Fruits",
    brutalityRating: 4,
    summary:
      "Prince Atheras ventures alone into a dangerous forest to rescue his captured swordmaster, ignoring his mother's warnings. In the jungle he crosses paths with Salei, a young scout from an isolated village that prizes male seed and has its own traditions about how to obtain it.",
    cover: "assets/covers/the_amazons_fruits.jpg",
    amazonUrl:
      "https://www.amazon.com/Ballbusting-Amazonian-Castratrix-Preun-BB-ebook/dp/B07XWPF8HM",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vR7EElMXTg5o4F_WWEu1J4RFfAKF5NJL6pe0lluaHapWP7ZNo7fouYChti7WlZrHV_0TzOk8LCoAdAO/pub",
    characterIds: ["atheras", "vergil", "salei", "queen_mother", "lurian"],
    state: 2,
    hideScenes: true,
    scenesOnLocalhost: true,
    scenes: [
      {
        path: "assets/scenes/the_amazons_fruits/01_knee_codpiece_v3.jpg",
        caption:
          "Prince Atheras thought he was prepared for the forest, but he wasn't prepared for the Amazon's knee. Salei is just excited to bring home some new seeds.",
      },
      {
        path: "assets/scenes/the_amazons_fruits/02_ride_shattered_v2.jpg",
        caption:
          "Ever since she heard something go *pop* between his legs, he's been screaming and crying a lot. Salei does her best to comfort the weak, irrational boy.",
      },
      {
        path: "assets/scenes/the_amazons_fruits/03_carried_on_her_back_v1.jpg",
        caption:
          "She carries him home on her back, his mush-filled scrotum sloshing against her back. Her village just got their latest seedless slave.",
      },
    ],
  },
  {
    id: 20,
    order: 180,
    wordCount: 25520,
    title: "School Bully",
    brutalityRating: 5,
    summary:
      "Robert's school bully Monique is exceptionally cruel to him. His mother, Melody, tries to help, but her own urges complicate matters, especially when she catches his fat-cocked friend masturbating in their bathroom and finds a new outlet for her dark desires.",
    cover: "assets/covers/school_bully_cover_v5_cast_stomp_punt.jpg",
    amazonUrl:
      "https://www.amazon.com/Ballbusted-School-Bully-Part-1-ebook/dp/B07X3NGYVZ",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQf1mQ7QQv9z6iUH6DZRHEYn3XF_aURjfZukcC-Ibc5xRI0OpD4yU-5hfKvhGrQS1ADEOL5wptL1L1D/pub",
    characterIds: [
      "robert",
      "monique",
      "melody",
      "maria",
      "malcolm",
      "michelle",
      "joan_white",
    ],
    state: 2,
    series: { id: "melody-adventures", order: 2 },
    scenes: [
      {
        path: "assets/scenes/school_bully/monique_stomps_robert_calc.png",
        caption:
          "Monique painfully corrects Robert's assumptions about her calculus abilities.",
      },
      {
        path: "assets/scenes/school_bully/monique_back_kick_outside_2_photo_real_cast_v6_inverted_prompt_test.png",
        caption:
          "Monique donkey kicks Robert's ball into his pelvic bone. Hope that didn't cause any permanent damage!",
      },
      {
        path: "assets/scenes/school_bully/monique_back_kick_outside_photo_real_cast_v1.png",
        caption:
          "Robert fails to defend himself as Monique gets ready to stomp on his crotch as hard as she can.",
      },
      {
        path: "assets/scenes/school_bully/final_hospital_convo_photo_real_cast_v1.png",
        caption:
          "In the clinic waiting room, Michelle cheerfully explains the benefits of the Drip-n-Snip - even though one of Robert's testicles is completely healthy, it really would be easier to just take them both out now. Melody is intrigued, but Robert seems to object for some reason.",
      },
      {
        path: "assets/scenes/school_bully/maria_milker_hospital_robert_relax_photo_real_v4.png",
        caption:
          "Dr. Jimenez got a little distracted while milking Robert's ball and fails to collect the full sample. Robert's not too worried about producing another one for her, until he learns just how thorough an OverEasy milker can be on his remaining testicle",
      },
      {
        path: "assets/scenes/school_bully/monique_bus_double_trouble.png",
        caption:
          "Monique carefully compares the differences between the two friends. Did someone seriously pop Malcolm's ball before she could?!",
      },
      {
        path: "assets/scenes/school_bully/school_bully_monique_melody_dual_contest_photo_real_v7_gym_shorts_plum.png",
        caption:
          "Melody and Monique race to see whose boy loses his fertility first.",
      },
      {
        path: "assets/scenes/school_bully/monique_hospital_vial_fertility_tease_photo_real_cast_v1.png",
        caption:
          "Robert can barely meet her eyes as Monique swirls his final sperm sample around and wonders aloud whether he still wants kids someday.",
      },
    ],
  },
  {
    id: 21,
    order: 220,
    wordCount: 2385,
    title: "Relief",
    brutalityRating: 1,
    summary:
      "A dragon couple, two months from their wedding. Hato has been denied for ages; he begs for one day of relief in exchange for an extra day of their culture's pre-ceremony tradition.",
    cover: "assets/covers/relief.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTYFdsidukSRvMu9bEuDO8LbJMenRKkALQ2bY7JFBRxs36bZ1duZCXPiK1f2WUcqxAxKZFPZjid5XET/pub",
    characterIds: ["hato", "naimi"],
    subtitle:
      "This takes place in the 'Red Dragon' universe, started by poiu and continued by kiwibb. Fanart by 9x9 (https://inkbunny.net/s/2226481)",
    state: 2,
    tags: ["Furry", "Based on other authors' work"],
  },
  {
    id: 22,
    order: 270,
    wordCount: 1304,
    title: "Caged",
    brutalityRating: 2,
    summary:
      "After five years in her cage, he's promised a gift for their anniversary. She keeps her word.",
    cover: "assets/covers/caged.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vScwbE6p1gmOjYx1gJwYRsBG4yaZxrYZOcM2eZa_7H0DPRw58GWhvUEwmD5aWjkagnEC3DiuGTrepJa/pub",
    characterIds: [],
    state: 2,
  },
  {
    id: 23,
    order: 290,
    wordCount: 2280,
    title: "Castration Appointment at the Kink Agency",
    brutalityRating: 3,
    summary:
      "He's paid the agency a hefty fee for a very specific, permanent appointment. She'll do anything for that price.",
    subtitle:
      "Script written by me, and beautifully performed by an ASMR artist I've since lost contact with.",

    cover: "assets/covers/castration_appointment_at_the_kink_agency.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSmRTiAPjYMYME6TkjqBo2WIALcx0zF8bwSBtoiAcpB29emdpneSkyBUzTQOmqxI8WW0F0EHiFLL1G9/pub",
    audioUrl: "assets/audio/castration_appointment_at_the_kink_agency.m4a",
    characterIds: [],
    state: 2,
  },
  {
    id: 24,
    order: 330,
    wordCount: 3781,
    title: "Food for Thot",
    brutalityRating: 4,
    summary:
      "Emma spots the perfect pair at the gym. Jose's used to girls drooling over his package—but she's got more than one thing on her mind, and his cojones are on the menu.",
    cover: "assets/covers/food_for_thot.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSkCwlzQvhfAUEGIKey5gPeAsLdLNPfLBejwsRtqt53HtEQIgBPCYxnr_Oue17IT1xLzRFhEk5KgX-m/pub",
    characterIds: ["emma", "jose"],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/food_for_thot/emma_gym_drools_at_bulge_v3.png",
        caption: "Emma drools at Jose's bulge from across the weight room.",
      },
      {
        path: "assets/scenes/food_for_thot/emma_facesit_final_castration_v3_extreme_closeup.png",
        caption: "Emma savoring her mouthful.",
      },
      {
        path: "assets/scenes/food_for_thot/gym_after.png",
        caption: "Jose's empty sack reveals the damage Emma has done.",
      },
    ],
  },
  {
    id: 25,
    order: 340,
    wordCount: 20098,
    title: "Friendzoned",
    brutalityRating: 5,
    summary:
      "Alyssa's always been out of Jon's league, and he would do anything to change. So when she asks for a pair of testicles to relieve some stress on, he's too eager to assist. Will that be enough to get him a chance to date the girl of his dreams?",
    cover: "assets/covers/friendzoned_cover_study_hall_alyssa_jon_v1.png",
    amazonUrl:
      "https://www.amazon.com/Friendzoned-part-Losing-ball-dreams-ebook/dp/B07X1346G7",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSas93kZnUArH8U_GUSKjn3vkVSgKdlcp44id_q0dcsv-J0eGTExnF5mpLsdwvh1kASg74ll7k1X412/pub",
    characterIds: [
      "jon",
      "alyssa",
      "chad",
      "monique",
      "dr_s",
      "cathy",
      "michelle",
      "joan_white",
    ],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/friendzoned/alyssa_lip_bite_guilty_direct_camera_oops_v1.png",
        caption:
          "Oops...I think I felt one pop. You didn't need both of your nuts, did you?",
      },
      {
        path: "assets/scenes/friendzoned/ch02_orchiectomy_photo_real_cast_v1.png",
        caption:
          "I'm so sorry, sir, your left testicle is completely irreparable. Yes, we tried our best. Yes, we know your girlfriend did it by accident. You'll be ok. With only one nut, your sexual function might change, but you'll still be able to function. But we need to snip leftie out right away, now.",
      },
      {
        path: "assets/scenes/friendzoned/ch03_hospital_ruined_orgasm_photo_real_cast_v1.png",
        caption:
          "Oh no...not again. I'm so sorry I came down full force on your boner like that. Did...did they really have to snip it at the base? Let me take a look beneath your gown - oh my god. There's...there's not even an inch left, it's just a smooth scar above your half-empty scrotum. I'm so sorry.",
      },
      {
        path: "assets/scenes/friendzoned/ch06_three_thumb_castration_v5_inked.png",
        caption:
          "It's better this way, Jon. We can still be friends...eventually.",
      },
    ],
  },
  {
    id: 26,
    order: 390,
    wordCount: 10515,
    title: "Busted by the Babysitter",
    brutalityRating: 4,
    summary:
      "Alise hires the girl next door to watch her LEGALLY ADULT stepsons for the weekend. Eric's sure he can finally get with Melody—but she's been watching him too, and her 'accidents' have a way of adding up.",
    cover: "assets/covers/busted_by_the_babysitter.jpg",
    amazonUrl:
      "https://www.amazon.com/Neutered-Girl-Next-Door-Adventures-ebook/dp/B0GZPX5V9R",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSCFSsYv9k5JNRuwqyMvtMBCESmShx9HFjIHjnnUFwG0DKcMhN4Lkx-AvSzawnOHyHDv1HylaLObYYm/pub",
    characterIds: ["melody", "eric", "bryan"],
    state: 2,
    series: { id: "melody-adventures", order: 3 },
    scenes: [
      {
        path: "assets/scenes/busted_by_the_babysitter/ch01_first_knee_aftermath_v2.jpg",
        caption:
          "Melody 'accidentally' knees Eric in the goolies. \"Oh no, are you okay sweetie? Nothing popped, right?\"",
      },
      {
        path: "assets/scenes/busted_by_the_babysitter/ch01_gaming_stomp_v2.jpg",
        caption:
          "Eric's chilling on the floor, playing video games, moments before Melody takes a devastating 'trip' and plants all of her weight directly onto his testicles. Boys really need to be more careful!",
      },
      {
        path: "assets/scenes/busted_by_the_babysitter/ch02_post_freeing_aftermath_v3.jpg",
        caption:
          "Melody triumphantly stands over the newly halfstrated Bryan. The poor boy struggles to stay conscious through the excruciating pain of a recently liquified gonad.",
      },
      {
        path: "assets/scenes/busted_by_the_babysitter/ch03_kneel_savoring_v5.jpg",
        caption:
          "Bryan was so close to losing his virginity with the girl of his dreams. Melody is taking something else from him entirely.",
      },
    ],
  },
  {
    id: 27,
    order: 380,
    wordCount: 9159,
    title: "Living with Ballbusting Witches",
    brutalityRating: 3,
    summary:
      "Sean moves in with his stepmom Genovia and stepsister Sylvana—both witches with powers over male arousal and orgasm. They have very different plans for him, and his resistance pushes them to extremes.",
    cover:
      "assets/covers/living_with_ballbusting_witches_kitchen_magic_v11.jpg",
    amazonUrl:
      "https://www.amazon.com/Living-ballbusting-witches-Preun-BB-ebook/dp/B07X6GJ99F",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vS0bA6zQ9zU7aFW-AqA_k8k0VfL5VcfC8s43Z4kr1Fa71x3QuNeL9ujwSPiGzP2xJwtkl8TBKdgpR8C/pub",
    characterIds: ["genovia", "sylvana", "sean_witches"],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/living_with_ballbusting_witches/prom_1988_public_humiliation.png",
        caption: "Prom 1988 — public humiliation, on stage.",
      },
      {
        path: "assets/scenes/living_with_ballbusting_witches/kitchen_table_hex_v4.jpg",
        caption: "The kitchen-table hex.",
      },
      {
        path: "assets/scenes/living_with_ballbusting_witches/sylvana_knee_at_stairs_v5.jpg",
        caption:
          "Sylvana knees Sean right in the goolies while he's trying to get some ice to soothe his blueballs.",
      },
      {
        path: "assets/scenes/living_with_ballbusting_witches/anthony_flashback_rupture_v10.jpg",
        caption:
          "Genovia experiments with her powers in college, and Anthony suffers a double testicular rupture as a result.",
      },
      {
        path: "assets/scenes/living_with_ballbusting_witches/kitchen_climax_collision_v10.jpg",
        caption:
          "Sylvana ramps her arousal spell up as hard as she can. Genovia realizes what is happening, but it's too late.",
      },
      {
        path: "assets/scenes/living_with_ballbusting_witches/sylvana_dark_awakening_v6.jpg",
        caption: "Sylvana's dark awakening.",
      },
    ],
  },
  {
    id: 28,
    order: 510,
    wordCount: 7063,
    title: "Testy",
    brutalityRating: 4,
    summary:
      "Kaitlin's self defense class helps her make hilariously painful pranks on her brother even funnier than usual.",
    cover: "assets/covers/testy.jpg",
    amazonUrl:
      "https://www.amazon.com/Testy-Ballbusting-Prank-Gone-Too-ebook/dp/B07X1Z92PP",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTAU43kVpZAcbYWpK5C8qNpyBgG1PZuYL9WrxJOUK741wmXWHxxkqzK0qDyGI6s4z6Hh1-X5OHA05LG/pub",
    characterIds: ["steven", "kaitlin", "amy_lachbruchjunge", "june", "serena"],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/testy/aftermath_in_self_defense_class.jpg",
        caption:
          "Kaitlin plans a hilarious prank on Steven! That little crunch she felt probably didn't mean anything - a kick to the balls can't actually do any permanent damage, right? It's just funny!",
      },
      {
        path: "assets/scenes/testy/pre_op_1_kaitlin_meddles.jpg",
        caption:
          "Turns out, that little kick was a lot more serious than Kaitlin thought - Steven's ball is already ruptured, and he's going to need surgery to save it. If only she didn't play yet another prank on him in the operating room...",
      },
      {
        path: "assets/scenes/testy/post_op_1_wrong_ball.jpg",
        caption:
          "Steven discovers he's lost his last healthy testicle, and the shattered remains of righty are still floating around inside his ballsack.",
      },
      {
        path: "assets/scenes/testy/pre_op_2_doctor_dismayed.jpg",
        caption:
          "The doctor is annoyed at the extra work she'll have to do, while Steven deals with the pain of his first surgery and the devastating effects of his upcoming one.",
      },
      {
        path: "assets/scenes/testy/post_op_2_wheeled_out.jpg",
        caption:
          "Kaitlin wheels Steven out, significantly lighter between the legs.",
      },
    ],
  },
  {
    id: 29,
    order: 370,
    wordCount: 1672,
    title: "Legalese",
    brutalityRating: 5,
    summary:
      "After the Penile Necessity Assessment law, the government moves fast. Ross wakes up at the clinic—and the nurse is ready to see if he gets to keep his cock.",
    cover: "assets/covers/legalese.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQp_4y7LJnHity8IKFUGkj_ScJ66i4HpU-yKIUslA2qmWCe8agtSxLe-_W7-Cza9tY3MCmi9JEF_uui/pub",
    characterIds: ["ross", "the_nurse"],
    state: 2,
  },
  {
    id: 30,
    order: 460,
    wordCount: 6417,
    title: "Postop",
    brutalityRating: 3,
    summary:
      "An employee at Over Easy Technologies wakes up after agreeing to a company-mandated procedure to keep his job. His manager wants a follow-up—and the office has changed in ways he didn't expect.",
    cover: "assets/covers/postop_final.png",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSzw9FeU_bw3kinMgr4kctK9sPG_m9JTLgSxyaGA4t0Ie6VdJftpzR0LI8KcxjK_GW0b0r1GHDkjcCA/pub",
    characterIds: [
      "james_postop",
      "diane_postop",
      "amanda_postop",
      "amber_postop",
      "shardene",
      "the_nurse",
    ],
    subtitle: "Commission for a continuation between two captions.",
    state: 2,
    tags: ["Based on other authors' work"],
    scenes: [
      {
        path: "assets/scenes/post_op/scene_wake_up_stirrups_v2_draped.jpg",
        caption:
          "Ooh, someone's awake! Your double orchiectomy went just find - we've snipped both healthy testicles out. As your testosterone drains out, you'll find your little dick will shrivel up, you'll become a lot less distracted by pretty women, and concentrating on work will be so much easier. Welcome to your new life, and congratulations on choosing your career over your sex life! Over Easy Technologies would like to thank you for your service and contribution to our bottom dollar. After all, a castrated employee is an efficient employee!",
      },
      {
        path: "assets/scenes/post_op/scene_jar_reveal_v2_softer.jpg",
        caption:
          "Yup - those are what you think they are, James. Your testicles. Sitting in a jar in your bosses desk for all of eternity. Disconnected, deadened, and safe from any chance of reproducing.",
      },
      {
        path: "assets/scenes/post_op/scene_video_shoot_facecloseup_v4.jpg",
        caption:
          "Come on - show us what you got, James! Try your hardest to make that little guy twitch! The whole company deserves to see exactly what the effects of a castration are. That's perfect! You're so limp even though you're trying SO hard, it's adorable.",
      },
      {
        path: "assets/scenes/post_op/scene_selfie_say_cheese_v1.jpg",
        caption: "Say cheese, nutless!",
      },
      {
        path: "assets/scenes/post_op/scene_strip_club_realization_v4_dress.jpg",
        caption:
          "Ok - it's ok. I mean, your friends already paid. I'm not mad at you. If you can't get it up during a lap dance, it's just your loss. But it's not your fault - I understand you went through a big operation recently, and you don't have quite the pep down there that you used to, right?",
      },
      {
        path: "assets/scenes/post_op/scene_auditorium_screening_v1.jpg",
        caption:
          "The whole company is watching you, James! Your face, name, and corporate email blown up on the auditorium wall while you sink into your seat. You're not even trying to hide your shame - you're just trying to get through it as quickly as possible. If anyone had any doubt that you'd lost your balls for real, those are gone now.",
      },
      {
        path: "assets/scenes/post_op/scene_deluge_inbox_v2_softened.jpg",
        caption:
          "The chopped balls challenge is incredibly distracting - thousands of videos from would-be sexual partners are flooding your work inbox. You try to stay on top of them but being reminded day in and day out of your empty, useless scrotum is very distracting, and your performance has started to dip again.",
      },
    ],
  },
  {
    id: 31,
    order: 430,
    wordCount: 2818,
    title: "Office Management",
    brutalityRating: 5,
    summary:
      "An office worker's recovery period after a disciplinary procedure is over. His manager has a remote for the microchip in his remaining testicle—and company policy leaves no room for slip-ups.",
    cover: "assets/covers/office_management.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTN5vggyeVjO2Q-btRDHYMD7pIokJV8I4XvBZzg-c_ZWQwPsGhMEOkL4N-FfbD4LQcwSkklj5le239n/pub",
    characterIds: [],
    subtitle:
      "Followup to a beautiful RP I did with someone on tumblr way back in the day.",
    state: 2,
  },
  {
    id: 32,
    order: 400,
    wordCount: 2664,
    title: "Nash Equilibrium",
    brutalityRating: 5,
    summary:
      "Cathy runs a fascinating experiment studying the effects of testicular peril on the prisoner dilemma.",
    cover: "assets/scenes/nash_equilibrium/scene_lab_triplets_cathy_v2.png",
    subtitle:
      "The perfect story for the guy looking for more math in their ballbusting stories. Published on Amazon as part of a collection with the title 'Ballbusting Lab'.",
    amazonUrl:
      "https://www.amazon.com/Three-Ballbusting-Short-Stories-Castrated-ebook/dp/B07X3LZJ55",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQ7qBzB6EpL3DM7VcR7CsGgOKzJnF__EPTLO9uX1-7vbOtW7WoSnWo1rFgrClES0qrezqXpfvT13KzY/pub",
    characterIds: ["cathy"],
    scenes: [
      {
        path: "assets/scenes/nash_equilibrium/scene_lab_triplets_cathy_v2.png",
        caption:
          "Cathy begins her fascinating experiment on how fraternal psychology and male fragility can affect game theoretic equilibiria.",
      },
      {
        path: "assets/scenes/nash_equilibrium/nash_equilibrium_part2_cover_v1.png",
        caption: "Now, for the next experiment...",
      },
    ],
    state: 2,
  },
  {
    id: 33,
    order: 590,
    wordCount: 1291,
    title: "The First Guy I Ever Ballbusted",
    brutalityRating: 3,
    summary:
      "Very short first-person story I wrote as a script for someone long ago. She's since taken her content down and I respect her wishes - but you can still read the script here.",
    cover: "assets/covers/the_first_guy_i_ever_ballbusted.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vT_B6lDYNi_ICH9IOVhhhMWE6YTtkKSbvma4E7nO4TxlxOMa9KGVO9lq3BiZqgnhMn3gJSYvSJepL71/pub",
    characterIds: [],
    state: 2,
  },
  {
    id: 34,
    order: 420,
    wordCount: 3422,
    title: "No Nut Narrator: Squeeze",
    brutalityRating: 1,
    summary: "Day 3 of No Nut November. Steve just wants to get home.",
    subtitle: "Part of KiwiBB's No Nut Narrator challenge.",

    cover: "assets/covers/no_nut_narrator_squeeze.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQWfM9IddQtsF4pQ9zXVzFNSu9xSB13fIIoo8XktLz5j_k_Ov5wqc1IZ5az6XJfIZruQfxFb554pptK/pub",
    characterIds: [],
    state: 2,
    series: { id: "no-nut-narrator", order: 1 },
  },
  {
    id: 35,
    order: 410,
    wordCount: 897,
    title: "No Nut Narrator: Ass",
    brutalityRating: 1,
    summary:
      "Day 10 of No Nut November. Jordan goes bikini shopping with Ashley.",
    subtitle: "Part of KiwiBB's No Nut Narrator challenge.",
    cover: "assets/covers/no_nut_narrator_ass.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSYLqxpzpv0avqu9uBNT8-ejRcsIX9V5fKfEzarP_lCWpV9oqrQItoKQeK0rRk0D3cer6TgM2Y57TR3/pub",
    characterIds: [],
    state: 2,
    series: { id: "no-nut-narrator", order: 2 },
    tags: ["No Nut Narrator"],
  },
  {
    id: 36,
    order: 450,
    wordCount: 8019,
    title: "Paperwork",
    brutalityRating: 5,
    summary:
      "Officer Alice brings in a suspect for questioning. The city's enhanced interrogation rules allow testicular torture—and the paperwork says exactly how far she can go. Getting the confession is the job; the rest is procedure.",
    cover: "assets/covers/paperwork_cover_v4_notext.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRETewpFyT0mnciKkMK8R97T-pDEcqkZ3siKhKg1oxgtWrgOe08CN7dLQLJ3c56bmZNcx86DyPlzGyZ/pub",
    characterIds: ["officer_alice", "ivan", "lieutenant_maria"],
    state: 2,
    scenes: [
      {
        path: "assets/scenes/paperwork/1_paperwork_alice_pliers_v5_chestup.png",
        caption: "Officer Alice begins extracting her confession with pliers.",
      },
      {
        path: "assets/scenes/paperwork/2_paperwork_alice_pin_raised_v5_chestup.png",
        caption:
          "Some suspects are very stubborn. But a good detective always has another lead! Alice's needles are surely just the trick to get justice served. Unfortunately, the scumbag keeps up his pointless lie even when she ruptures his left testicle.",
      },
      {
        path: "assets/scenes/paperwork/3_paperwork_alice_maria_coffee_chat.png",
        caption:
          "A small paperwork mixup threatens to tank the investigation - but Maria assures her it's not a big deal. She'll just have to destroy the man's other testicle to work it out.",
      },
      {
        path: "assets/scenes/paperwork/4_paperwork_crunch_split_reaction.png",
        caption:
          "Alice loses her cool and pops Ivan's last ball. If only he'd confessed sooner.",
      },
      {
        path: "assets/scenes/paperwork/5_paperwork_alice_pearl_v5_chestup.png",
        caption:
          "She admires her handiwork, the last remains of the criminal's sexlife still miraculously intact. Ivan stupidly keeps begging to be let go, as if he's innocent? That's a bad move, since he's still got more for her to take...",
      },
      {
        path: "assets/scenes/paperwork/6_paperwork_alice_papercutter_v1.png",
        caption:
          "After slicing his dick into dozens of paper-thin slices, Officer Alice has to endure the most tortuous part of her job - bagging and tagging all of the evidence. Paperwork can be a real pain sometimes!",
      },
    ],
  },
  {
    id: 37,
    order: 470,
    wordCount: 1378,
    title: "Prank Gone Wrong",
    brutalityRating: 3,
    summary:
      "She hasn't seen him at school for two weeks—not since she and her friends pulled a prank on him behind the bleachers. She runs into him and wants to know how he's been.",
    cover: "assets/covers/prank_gone_wrong.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQWua-pQJOAP2ZSyU5sFNSozli-i0KnBK1AkISCJMkY_xMpL4zcwkaiTkJbogDyeFWNYvYaNne5N762/pub",
    characterIds: [],
    state: 2,
  },
  {
    id: 38,
    order: 360,
    wordCount: 11728,
    title: "James' Big Balls",
    summary:
      "James's cousin Sarah stays at his place for the weekend. What begins as secret ballbusting during a family movie turns into a brutal weekend alone together.",
    brutalityRating: 3,
    cover: "assets/covers/james_big_balls.jpg",
    subtitle:
      " This was a commission to extend an existing story whose source I've since lost. Part 3 is the only part I've written.",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSU4uTw0_e32omJ7hRARitDiwSdX-MiuPuyLde4BYZk6DSU6wxhVcenbKDREtxuox9NSGnuyZ5svd1r/pub",
    state: 2,
    tags: ["Based on other authors' work"],
  },
  {
    id: 39,
    order: 620,
    wordCount: 522,
    brutalityRating: 3,
    title: "Trust issues",
    summary:
      "Tim's girlfriend Jenny has been ramping up the dominance. When she asks if he trusts her with a knife, saying yes might mean giving up more than he ever imagined.",
    cover: "assets/covers/trust_issues.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRQEaO-eWJxiU6v7YmbiL2Fwo5G8O3Z9zgjmQ2BTfuufLcKvf5LxU4cjMiA9eFxKBNpFBIu_1lc8Dyb/pub",
    characterIds: ["jenny"],
    state: 2,
    tags: ["Based on other authors' work"],
  },
  {
    id: 40,
    order: 210,
    wordCount: 67344,
    brutalityRating: 5,
    title: "Dragon Slaying Alternative Chapter 13: Kayla",
    summary:
      "After having his balls beaten 50 different ways by a panoply of beautiful anthropomorphic women, the red dragon P'oiu has an exceptionally difficult choice to make. He chooses...poorly.",
    subtitle:
      "Poiu is the original author of the first 12 chapters of this story, from here. While I’m not a furry myself, I appreciate his (and KiwiBB’s) red dragon world. Someone commissioned me to make an alternative to chapter 13, as well as two endings. Cover image by Achromasluth",
    cover: "assets/covers/dragon_slaying.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTUG5kvCCVa1GAQuZALyLUYM6smQs0mg2kAmF9UXScDNTBeM6rp7JhmXQEqoLJKT0fR5EWmAymSGu6X/pub",
    characterIds: ["kayla"],
    state: 2,
    tags: ["Furry", "Based on other authors' work"],
    scenes: [
      {
        path: "assets/scenes/dragon_slaying/ch01_orca_first_mace_strike.png",
        caption: "Ch. 1 — Orca's first mace strike to the dragon's pair.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch02_orca_ninth_kick_climax.png",
        caption:
          "Ch. 2 — Orca's ninth kick brings P'oiu off in spite of himself.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch03_opal_untwisting.png",
        caption: "Ch. 3 — Opal untwists what's left of him.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch04_opal_riding_climax.png",
        caption: "Ch. 4 — Opal rides him to climax.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch05_orca_wall_threat.png",
        caption: "Ch. 5 — Orca pins him to the wall and threatens.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch06_tiger_quarterstaff.png",
        caption: "Ch. 6 — the tiger's quarterstaff between his legs.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch07_hippo_stomping.png",
        caption: "Ch. 7 — the hippo stomps in earnest.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch08_lia_first_fuck_squeeze.png",
        caption: "Ch. 8 — Lia's first fuck-squeeze.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch09_lia_pop_attempt_stomp.png",
        caption: "Ch. 9 — Lia's first attempt to pop one.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch10_hot_tub_caught.png",
        caption: "Ch. 10 — caught in the hot tub.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch11_lia_thumping_caught.png",
        caption: "Ch. 11 — Lia, mid-thump, caught in the act.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch12_three_women_debate.png",
        caption: "Ch. 12 — the three women debate his fate.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_01_lia_rage_pummeling.png",
        caption: "Ch. 13 — Lia's rage pummeling begins.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_02_lia_final_stomp.png",
        caption: "Ch. 13 — Lia's final stomp.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_03_kayla_castration_setup.png",
        caption: "Ch. 13 — Kayla sets up for the castration.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_04_lia_tail_smack.png",
        caption: "Ch. 13 — Lia's tail-smack across the sack.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_05_first_pop_left_nut.png",
        caption: "Ch. 13 — first pop, left nut.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_06_opal_slam_squelch.png",
        caption: "Ch. 13 — Opal's slam — squelch.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_07_regen_crnch_squick.png",
        caption: "Ch. 13 — the regenerated nut: crunch, squick.",
      },
      {
        path: "assets/scenes/dragon_slaying/ch13_08_final_pop_castration.png",
        caption: "Ch. 13 — the final pop. Castration complete.",
      },
    ],
  },
  {
    id: 41,
    order: 490,
    title: "Road Trip",
    brutalityRating: 1,
    cover: "assets/covers/road_trip.jpg",
    summary:
      "Dava and Jeff (who met freshmen year of college) go on a road trip with his parents! But it's so boring in the back seat. Hopefully,  Dava can find a way to entertain herself.",
    subtitle:
      "Ancient commission from crushednutz on tumblr that I never finished.",
    state: 1,
    hideFromCatalog: true,
    characterIds: ["dava", "jeff"],
  },

  {
    id: 42,
    order: 190,
    wordCount: 10021,
    title: "The Ballbusting Arena 6: Natalie Enters the Ring",
    brutalityRating: 4,
    cover: "assets/covers/arena_6.png",
    amazonUrl: "https://www.amazon.com/dp/B0GZ4YQ7YW",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vS32jqSSfXDaR_nKKo59asBOgSRmbZ5zn2msh9_8ov7AwMgq1o3SCWgfp5aearAIm3-dO-Hj1LJlnr2/pub",
    releaseDate: "2026-04-26",
    summary:
      "Natalie finally gets her nerve up to sign up for the arena. The Nguyen twins look forward to an easy 2 vs. 1 fight against the shy girl.",
    state: 2,
    series: { id: "ballbusting-arena", order: 6 },
    characterIds: ["natalie", "nguyen_twins", "brian"],
    scenes: [
      {
        path: "assets/scenes/arena_6/twins_center.png",
        caption:
          "The Nguyen twins think they're ready for the Arena. They aren't.",
      },
    ],
  },

  {
    id: 43,
    order: 200,
    wordCount: 28712,
    fullLengthNovel: true,
    title: "Andrea and Lucas: Part 1",
    brutalityRating: 5,
    cover: "assets/covers/andrea_and_lucas.png",
    summary:
      "She's a thicc goth dommy mommy who takes self defense classes. He's a religiously repressed genius nerd with a rare hyperspermia disorder. She's got a roommate who does pranks for social media, and a sister who works as a urological surgeon. He's got a stepmom who's part of an insane femdom cult that he barely escaped from intact. Hijinx ensure. Balls get popped.",
    subtitle: "My first 'premium' story, exclusively for sale.",
    state: 2,
    hideFromCatalog: true,
    catalogRedirectId: 62,
    series: { id: "andrea-lucas", order: 1 },
    releaseDate: "2026-03-28",
    characterIds: [
      "andrea",
      "lucas",
      "izzie",
      "tamara",
      "bridget",
      "nate",
      "hunter",
    ],
    tags: ["Premium Story"],
    purchaseParts: ANDREA_LUCAS_PURCHASE_PARTS,
    previewRead: {
      md: "assets/stories/43.md",
      fromChapter: 1,
      toChapter: 2,
    },
    scenes: [
      {
        path: "assets/scenes/andrea_and_lucas/izzie_and_sterilizer.png",
        caption:
          "Izzie shows off OverEasy, inc.'s latest in cutting edge female self defense technology: The Sterilizer™! It's the first taser specifically designed to remove your (male) attacker from the gene pool.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/sterilizer_aftermath.png",
        caption:
          "Izzie's recent involuntary 'costar' deals with the fact that his semen is completely sperm-free after she gives him a hilarious demonstration of how the Sterilizer™ works.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_ball_killers_heel_skit_v8_cute_smile_clean.png",
        caption:
          "Now, it's time to show off the Ball Killers™! As fashionable as they are functional, these devious little heals will keep you sexy on the dance floor and safe anywhere there's a dangerous man around, as long as you don't mind cleaning bits of nutmeat off them when you're finished.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_eunuchcorn_jeans_skit_bridget_punt_shop_remote_v10.png",
        caption:
          "Bridget demos a jeans-store punt for the cameras while Andrea's sterilized ex sobs into a pair of Nate the Great branded denim—and Izzie's already grinning like the verdict is final.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_eunuchcorn_jeans_skit_v1.png",
        caption:
          "Izzie visits Andrea's eunuch ex-boyfriend at the jeans store and teases him about the permanent, irreversible injury she inflicted for the sake of content.",
      },
    ],
  },

  {
    id: 44,
    order: 320,
    wordCount: 3697,
    title: "Courtroom Wedding",
    summary:
      "Mal'ko and Taviri are excited to get married, but the insanity of the Red Dragon marital industrial complex is offputting. They opt for a simple, quick courtroom wedding.",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vS8Bqzs-hZYnPrTxOBrh5RDXXVGYRm1DhKEkKtPW1Lj06DEG54-hUtVCUtOnRU5yIUEwAbXNZRW7Bb0/pub",
    cover: "assets/covers/courtroom.png",
    coverFlip: "assets/covers/courtroom_nsfw_1.png",
    state: 2,
    releaseDate: "2026-03-21",
    characterIds: ["malko", "taviri"],
    tags: ["Furry", "Based on other authors' work"],
    brutalityRating: 2,
    scenes: [
      {
        path: "assets/scenes/courtroom_wedding/ballprint_dragon_v9.png",
        caption: "Mal'ko's ballprint pressed against the courtroom slacks.",
      },
      {
        path: "assets/scenes/courtroom_wedding/ballprint_dragon_v8.png",
        caption: "Same ballprint, wider angle.",
      },
      {
        path: "assets/scenes/courtroom_wedding/ballprint_dragon_v7.png",
        caption: "Same ballprint, tighter cut.",
      },
      {
        path: "assets/scenes/courtroom_wedding/ballprint_dragon_v4_2d.png",
        caption: "Earlier composition of the same shot.",
      },
    ],
  },

  {
    id: 45,
    order: 480,
    wordCount: 3667,
    title: "Courtroom Wedding (Human Edition)",
    summary: "Human version of Courtroom Wedding.",
    cover: "assets/covers/courtroom_human.png",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vS4fMKNw3FphU7IKg_F5XtU6mq751qUSKHhebA4W5wGPs4iZj361ikKW9rB1s0QWvki8W6A9q4vRnTx/pub",
    state: 2,
    releaseDate: "2026-03-21",
    characterIds: [],
    brutalityRating: 2,
    tags: ["Based on other authors' work"],
  },
  {
    id: 46,
    order: 500,
    wordCount: 12848,
    title: "Melody Seduces a Virgin",
    summary:
      "Melody's castration kink is back in full force, ever since her son lost his balls. She's been craving a chance to explore her awakened urges, and the nervous, virginal Ryan is just the guy to help her.",
    cover: "assets/covers/melody_seduces_a_virgin.png",
    state: 2,
    series: { id: "melody-adventures", order: 1 },
    amazonUrl: "https://www.amazon.com/dp/B0H1J6MB7C",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTw7ksLCB2UgTKpZGwSoE8dGkhwoHkCkg5_iUz8ga467w2A1twmZ-nuj_iYocjiUTdSHanhPdfMArhS/pub",
    characterIds: ["melody", "ryan", "malcolm"],
    brutalityRating: 4,
    releaseDate: "2026-05-11",
    scenes: [
      {
        path: "assets/scenes/melody_seduces_a_virgin/taxi_play_v7_thigh.png",
        caption:
          "Melody reassures Ryan that losing his virginity will be fun. She'll be gentle.",
      },
      {
        path: "assets/scenes/melody_seduces_a_virgin/back_kick_v4_aftermath.png",
        caption:
          "She wasn't gentle. The pain is too much for Ryan to bear - he can't take it anymore. Melody disagrees.",
      },
      {
        path: "assets/scenes/melody_seduces_a_virgin/ride_squish_v6_solo_aftermath.png",
        caption:
          "Melody finally lets Ryan enter her. Feeling his last testicle explode into pulp between her pussy lips is exactly what she needed to get off.",
      },
      {
        path: "assets/scenes/melody_seduces_a_virgin/hospital_visit_v1.png",
        caption:
          "The morning after, Ryan lays in the hospital, recovering from his castration. Melody offers him some comfort, and a very generous offer.",
      },
    ],
  },
  {
    id: 47,
    order: 170,
    fullLengthNovel: true,
    wordCount: 85857,
    title: "Andrea and Lucas: Part 2",
    brutalityRating: 6,
    cover: "assets/covers/andrea_and_lucas_part_2_cover_eve_abby_kay_v1.png",
    summary:
      'Andrea and Lucas\'s ballcracking adventures continue in part 2! On their third date at the Cherry Pop! concert, Lucas learns exactly what a "mush pit entails", while Tamara deals with her incompetent new medical intern. Afterwards, Andrea shows him a new way to submit to her. And when Lucas has a sudden involuntary "family" reunion, it\'s up to Izzie, Andrea and Tamara to save him from the clutches of the brutal Church of the Broken Tree.',
    state: 2,
    hideFromCatalog: true,
    catalogRedirectId: 62,
    releaseDate: "2026-07-04",
    series: { id: "andrea-lucas", order: 2 },
    previewRead: {
      md: "assets/stories/47-preview.md",
      fromChapter: 8,
      toChapter: 10,
    },

    characterIds: [
      "andrea",
      "lucas",
      "izzie",
      "tamara",
      "yvette",
      "eve",
      "kay",
      "abby",
      "emma",
      "kaitlin",
      "trinn",
      "sunni",
      "felix",
      "greyson",
      "melody",
      "isaac",
      "judah",
      "elijah",
      "broken_tree_cultists",
      "cherry_pop",
    ],
    tags: ["Premium Story"],
    purchaseParts: ANDREA_LUCAS_PURCHASE_PARTS,
    scenes: [
      {
        path: "assets/scenes/andrea_and_lucas/ch08_cherry_pop_concert_stage_crowd_v1.png",
        caption:
          "Cherry Pop! is Andrea's favorite band, and tonight's mush pit promises to be epic.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/yvette_operates_on_sunni.png",
        caption:
          "Sunni insists his injuries aren't that bad, but Dr. Yvette knows better: she's definitely going to have to remove both of his testicles. In the background, Felix futilely begs her to give him the tiniest amount of basic medical attention so he can remain a man.",
      },

      {
        path: "assets/scenes/andrea_and_lucas/ch10_emma_confront_lucas_andrea_shocked_remote_v2.png",
        caption:
          "Oops! Emma doesn't see Andrea's cuff on Lucas, and mistakenly thinks it's open season on his nuts like every other unowned guy at the concert. Andrea doesn't take the violation lightly - nobody bruises her nerd's balls but her.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_and_melody_medical_tent.png",
        caption:
          "Melody encourages Tamara to give in to her darker urges while operating on Melody's current boytoy.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/STOMP.png",
        caption:
          "Andrea and Fiora compete to find out whose boy had stronger testicles.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_aftermath_final.png",
        caption:
          "Tamara, in the aftermath of the Cherry Pop! concert, deals with the insanely erotic clusterfuck that was the onsite medical tent, and the dozens of unnecessarily severed organs Yvette left lying around.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch12_end_under_sheets_joint_v3.png",
        caption:
          "Freshly fucked and feeling especially safe with his Goddess of a girlfriend, Lucas finally opens up about his past.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_biopsy_gun_cult_guard_v2_thin_worms_tattoos.png",
        caption:
          "Tamara attempts to extract information from a Church cult member. She only succeeds at extracting his nutmeat.",
      },

      {
        path: "assets/scenes/andrea_and_lucas/ch20_tamara_judah_testicular_defragmentation_v3.png",
        caption:
          "Testicular defragmentation is an especially painful medical procedure, but Tamara is an expert at it.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch20_judah_testicular_defrag_before_after_v3.png",
        caption:
          "Defragmentation may be excruciatingly painful, but a successful one can save a man's fertility. Especially if he's unlucky enough to have only one testicle.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch20_kay_unequal_trinity_mark_macro_v3_veiny_hairy_wrinkled.png",
        caption:
          "The Mark of the Unequal Trinity. Lucas will never be the same again.",
      },
    ],
  },
  {
    id: 62,
    order: 160,
    wordCount: 114569,
    fullLengthNovel: true,
    title: "Andrea and Lucas",
    brutalityRating: 6,
    cover: "assets/covers/andrea_and_lucas.png",
    summary:
      'She\'s a thicc goth dommy mommy who takes self defense classes. He\'s a religiously repressed genius nerd with a rare hyperspermia disorder. She\'s got a roommate who does pranks for social media, and a sister who works as a urological surgeon. He\'s got a stepmom who\'s part of an insane femdom cult that he barely escaped from intact. Hijinx ensure. Balls get popped. On their third date at the Cherry Pop! concert, Lucas learns exactly what a "mush pit entails", while Tamara deals with her incompetent new medical intern. Afterwards, Andrea shows him a new way to submit to her. And when Lucas has a sudden involuntary "family" reunion, it\'s up to Izzie, Andrea and Tamara to save him from the clutches of the brutal Church of the Broken Tree.',
    subtitle: "My first 'premium' story, exclusively for sale.",
    state: 2,
    series: { id: "andrea-lucas", order: 1 },
    releaseDate: "2026-07-04",
    characterIds: [
      "andrea",
      "lucas",
      "izzie",
      "tamara",
      "bridget",
      "nate",
      "hunter",
      "yvette",
      "eve",
      "kay",
      "abby",
      "emma",
      "kaitlin",
      "trinn",
      "sunni",
      "felix",
      "greyson",
      "melody",
      "isaac",
      "judah",
      "elijah",
      "broken_tree_cultists",
      "cherry_pop",
    ],
    tags: ["Premium Story"],
    purchaseParts: ANDREA_LUCAS_PURCHASE_PARTS,
    previewRead: {
      md: "assets/stories/62-preview.md",
    },
    chapterShares: [
      {
        chapter: 3,
        cover: "assets/covers/andrea_and_lucas_part_2_cover_eve_abby_kay_v1.png",
        title: "Andrea and Lucas — Chapter 8: Cherry Pop!",
      },
    ],
    scenes: [
      {
        path: "assets/scenes/andrea_and_lucas/izzie_and_sterilizer.png",
        caption:
          "Izzie shows off OverEasy, inc.'s latest in cutting edge female self defense technology: The Sterilizer™! It's the first taser specifically designed to remove your (male) attacker from the gene pool.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/sterilizer_aftermath.png",
        caption:
          "Izzie's recent involuntary 'costar' deals with the fact that his semen is completely sperm-free after she gives him a hilarious demonstration of how the Sterilizer™ works.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_ball_killers_heel_skit_v8_cute_smile_clean.png",
        caption:
          "Now, it's time to show off the Ball Killers™! As fashionable as they are functional, these devious little heals will keep you sexy on the dance floor and safe anywhere there's a dangerous man around, as long as you don't mind cleaning bits of nutmeat off them when you're finished.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_eunuchcorn_jeans_skit_bridget_punt_shop_remote_v10.png",
        caption:
          "Bridget demos a jeans-store punt for the cameras while Andrea's sterilized ex sobs into a pair of Nate the Great branded denim—and Izzie's already grinning like the verdict is final.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/izzie_eunuchcorn_jeans_skit_v1.png",
        caption:
          "Izzie visits Andrea's eunuch ex-boyfriend at the jeans store and teases him about the permanent, irreversible injury she inflicted for the sake of content.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch08_cherry_pop_concert_stage_crowd_v1.png",
        caption:
          "Cherry Pop! is Andrea's favorite band, and tonight's mush pit promises to be epic.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/yvette_operates_on_sunni.png",
        caption:
          "Sunni insists his injuries aren't that bad, but Dr. Yvette knows better: she's definitely going to have to remove both of his testicles. In the background, Felix futilely begs her to give him the tiniest amount of basic medical attention so he can remain a man.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch10_emma_confront_lucas_andrea_shocked_remote_v2.png",
        caption:
          "Oops! Emma doesn't see Andrea's cuff on Lucas, and mistakenly thinks it's open season on his nuts like every other unowned guy at the concert. Andrea doesn't take the violation lightly - nobody bruises her nerd's balls but her.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_and_melody_medical_tent.png",
        caption:
          "Melody encourages Tamara to give in to her darker urges while operating on Melody's current boytoy.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/STOMP.png",
        caption:
          "Andrea and Fiora compete to find out whose boy had stronger testicles.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_aftermath_final.png",
        caption:
          "Tamara, in the aftermath of the Cherry Pop! concert, deals with the insanely erotic clusterfuck that was the onsite medical tent, and the dozens of unnecessarily severed organs Yvette left lying around.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch12_end_under_sheets_joint_v3.png",
        caption:
          "Freshly fucked and feeling especially safe with his Goddess of a girlfriend, Lucas finally opens up about his past.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/tamara_biopsy_gun_cult_guard_v2_thin_worms_tattoos.png",
        caption:
          "Tamara attempts to extract information from a Church cult member. She only succeeds at extracting his nutmeat.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch20_tamara_judah_testicular_defragmentation_v3.png",
        caption:
          "Testicular defragmentation is an especially painful medical procedure, but Tamara is an expert at it.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch20_judah_testicular_defrag_before_after_v3.png",
        caption:
          "Defragmentation may be excruciatingly painful, but a successful one can save a man's fertility. Especially if he's unlucky enough to have only one testicle.",
      },
      {
        path: "assets/scenes/andrea_and_lucas/ch20_kay_unequal_trinity_mark_macro_v3_veiny_hairy_wrinkled.png",
        caption:
          "The Mark of the Unequal Trinity. Lucas will never be the same again.",
      },
    ],
  },
  {
    id: 48,
    order: 50,
    wordCount: 37981,
    title: "Quality Control",
    brutalityRating: 5,
    cover: "assets/covers/quality_control_cover_v1.jpg",
    summary:
      "Over Easy Technologies sells gear and gadgets for many different cases - from automatically extracting semen samples from men to disciplinary devices to self-defense weapons that target one part of the male anatomy in particular. Olivia is excited for her first day on the prestigious job, and can't wait to see behind the scenes exactly how Over Easy keeps the quality of their products consistently high.",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRLlzxx4u0Di4oHyD8zt285omUHIqPwV57dQlrc6UqLZJBrbBbB2FFxGWG84OWUkRpEy0AW_6AjfCNs/pub",
    characterIds: [
      "zennia",
      "cathy",
      "olivia",
      "elliot",
      "charlotte",
      "theodore",
      "nameless_volunteers",
      "cherry_pop",
    ],
    state: 3,
    releaseDate: "2026-08-24",
    chaptersToPublish: 6,
    chapterReleases: [
      {
        chapter: 1,
        title: "Introduction: Corporate Orientation",
        releaseDate: "2026-08-24",
      },
      {
        chapter: 2,
        title: "Chapter 1: XXXL AutoMilker",
        releaseDate: "2026-08-24",
      },
      {
        chapter: 3,
        title: "Chapter 2: BoySnapper™ Scrotal Stretcher",
        releaseDate: "2026-08-28",
      },
      {
        chapter: 4,
        title: "Chapter 3: SeedSpray™ seminal extraction nanobots",
        releaseDate: "2026-09-14",
      },
      {
        chapter: 5,
        title: "Chapter 4: Sterilizer™ Comprehensive Batch Test (CBT)",
        releaseDate: "2026-09-28",
      },
      {
        chapter: 6,
        title: "Chapter 5: The Break Room",
        releaseDate: "2026-10-15",
      },
    ],
    chapterShares: [
      {
        chapter: 1,
        cover: "assets/covers/quality_control_intro_foyer_v1.jpg",
        title: "Quality Control — Introduction: Corporate Orientation",
        description:
          "Olivia's first morning at OverEasy. Cathy meets her in the foyer, still wearing the morning's work, and ushers her in.",
      },
      {
        chapter: 2,
        cover: "assets/covers/quality_control_automilker_xframe_v1.jpg",
        title: "Quality Control — Chapter 1: XXXL AutoMilker",
        description:
          "Olivia's first product test. She gets her hands on the XXXL AutoMilker and cannot wait to try it.",
      },
      {
        chapter: 3,
        cover: "assets/covers/quality_control_ch02_cover_v1.jpg",
        title: "Quality Control — Chapter 2: BoySnapper™ Scrotal Stretcher",
        description:
          "Olivia's second QC test pairs her with a familiar face. He'll help her see if the BoySnapper™ scrotal stretcher lives up to its name.",
      },
      {
        chapter: 4,
        cover: "assets/covers/quality_control_ch03_cover_v1.jpg",
        title:
          "Quality Control — Chapter 3: SeedSpray™ seminal extraction nanobots",
        description:
          "Olivia tests out some experimental fertility extraction nanobots to help a lucky couple conceive. Zennia sits in on the inaugural test of her new flagship product.",
      },
      {
        chapter: 5,
        cover: "assets/covers/ch4_qc.png",
        title:
          "Quality Control — Chapter 4: Sterilizer™ Comprehensive Batch Test",
        description:
          "Olivia tests as many Sterilizers as she can, as fast as possible.",
      },
      {
        chapter: 6,
        cover: "assets/covers/quality_control_ch05_breakroom_lowangle_v13.jpg",
        title: "Quality Control — Chapter 5: The Break Room",
        description:
          "Olivia takes her break. Zennia helps her relax and explore her sexuality.",
      },
    ],
  },
  {
    id: 49,
    order: 150,
    wordCount: 26211,
    title: "Bereavement Counseling",
    brutalityRating: 1,
    summary:
      "Dr. Karen sees a new patient dealing with a particularly sensitive injury.",
    cover: "assets/covers/bereavement.png",
    characterIds: [
      "karen",
      "stuart",
      "michelle",
      "beverly",
      "lauren",
      "andrea",
      "sofia",
      "alyssa",
      "yvette",
      "tamara",
    ],
    state: 2,
    releaseDate: "2026-09-23",
    chapterReleases: [
      {
        chapter: 1,
        title: "Chapter 1: Denial",
        releaseDate: "2026-08-09",
      },
      {
        chapter: 2,
        title: "Chapter 2: Anger",
        releaseDate: "2026-09-23",
      },
    ],
    chapterShares: [
      {
        chapter: 1,
        title: "Bereavement Counseling — Chapter 1: Denial",
      },
      {
        chapter: 2,
        title: "Bereavement Counseling — Chapter 2: Anger",
      },
    ],
    tags: ["Premium Story"],
    purchaseParts: BEREAVEMENT_PURCHASE_PARTS,
    previewRead: {
      md: "assets/stories/49-preview.md",
      fromChapter: 1,
      toChapter: 2,
    },
  },
  {
    id: 50,
    order: 140,
    wordCount: 1027,
    title: "Lowblowtober 6: Accidental",
    brutalityRating: 3,
    summary:
      "Niles helps Alyssa move out. He does his best but he's not quite careful enough!",
    cover: "assets/covers/lowblow_tober_6_accident_cover_v9.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRrvgcLQJJdS-4HEGe-GFCyg3Exxy2y38nNZUk1GFE5Lx1CWv6rvoKzTyDVhclDh0Xast1x7J-bwepo/pub",
    characterIds: ["niles", "alyssa", "chad"],
    state: 2,
    releaseDate: "2026-10-06",
    series: { id: "lowblow-tober", order: 6 },
    scenes: [
      {
        path: "assets/scenes/lowblowtober_6_accidental/aftermath_circle_inset_v10.jpg",
        caption:
          "Niles tries to make excuses for why he can't finish the job he signed up for. Apparently, a ballsack full of pulp somehow prevents him from carrying the couch downstairs? Alyssa doesn't have time to wait around all day for him to come to terms with his new reality; she has a LOT of furniture for him to move.",
      },
    ],
  },
  {
    id: 51,
    order: 130,
    wordCount: 1437,
    title: "Lowblowtober 7: Fall",
    brutalityRating: 3,
    summary: "Leo and Izzie go climbing.",
    cover: "assets/covers/lowblow_tober_7_fall_v26.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTCHANHyg9ugNJbKFNFaQJxdwJ9EXVoj_5MiWR4-DlosrZueJE6HVR4Qc_Uwl6yEp27G2FhjFESIJxv/pub",
    characterIds: ["leo", "izzie"],
    state: 2,
    releaseDate: "2026-10-07",
    series: { id: "lowblow-tober", order: 7 },
    scenes: [
      {
        path: "assets/scenes/lowblowtober_7_fall/leo_harness_aftermath_v25.jpg",
        caption:
          "Leo screams in despair at what might be his last chance to have children. Other gymgoers are too occupied to help him as his harness finishes liquifying his precious little gonad.",
      },
    ],
  },
  {
    id: 52,
    order: 120,
    wordCount: 944,
    title: "Lowblowtober 8: Broken",
    brutalityRating: 1,
    summary: "Tamara helps a man with an unfortunate injury.",
    cover: "assets/covers/lowblow_tober_8_broken_cover_v19.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSf64XyVr1XGZ_IoMSoXiTVrDexkaFmRsHnWrWjgFEn7GfxL-lW60waO1EDMx8CPlWPgKqB4KFCe_bv/pub",
    characterIds: ["tamara", "broken_patient"],
    state: 2,
    releaseDate: "2026-10-08",
    series: { id: "lowblow-tober", order: 8 },
  },
  {
    id: 53,
    order: 110,
    wordCount: 1513,
    title: "Lowblowtober 9: Mid-Sex",
    brutalityRating: 1,
    summary:
      "The goth Goddess fucks her one-nutted boytoy. He'll probably be able to have kids afterwards, eventually.",
    cover: "assets/covers/lowblow_tober_9_midsex_cover_v15.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRYNwN9RThD_jElVbxroI6AG2pD5BtJeFEqvRGbJ9yXHX5EYVKFWcbtT30LXz5hpKqoBvjZrRDAxnL2/pub",
    characterIds: ["andrea", "lucas"],
    state: 2,
    releaseDate: "2026-10-09",
    series: { id: "lowblow-tober", order: 9 },
  },
  {
    id: 54,
    order: 100,
    wordCount: 2450,
    title: "Lowblowtober 10: Balls",
    brutalityRating: 3,
    summary:
      "It's important to regularly inspect your balls for any unusual lumps or bumps. They may be nothing to worry about, but it's better to be safe than sorry. If your doctor or coach recommends removing one or both, don't panic; boys can live perfectly normal lives with an empty scrotum.",
    cover: "assets/covers/lowblow_tober_10_balls_cover_v7.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vTKmXYrmztwmJQY28sCxCimgJ7-z7MUw35ab4gWVzsCjfIh0pX6jw9Bke6FleWnGcSlo1Tf1cU9laTq/pub",
    characterIds: [
      "joan_white",
      "tyler_johannes",
      "keaton",
      "grant_cocksworth",
      "conor",
    ],
    state: 2,
    releaseDate: "2026-10-10",
    series: { id: "lowblow-tober", order: 10 },
  },
  {
    id: 55,
    order: 90,
    wordCount: 1766,
    title: "Lowblowtober 11: Staring",
    brutalityRating: 3,
    summary:
      "Doctors all agree: vigorous outdoor exercise is excellent for your mental and physical health. However, very little research has been done on its effects on reproductive health.",
    cover: "assets/covers/lowblow_tober_11_staring_cover_v3.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQhkt3TwqeQKrPQnGVPQmxy9T2ESSaiw8Tzc3nlz0eBI-3-bbdltUC1U_E-e-LbUQ9MefJHvC8im4WQ/pub",
    characterIds: ["park_jogger", "park_creep", "serena", "karen"],
    state: 2,
    releaseDate: "2026-10-11",
    series: { id: "lowblow-tober", order: 11 },
    scenes: [
      {
        path: "assets/covers/lowblow_tober_11_staring_cover_v4.jpg",
        caption:
          "Two joggers have a lively discussion on the place of women in society.",
      },
      {
        path: "assets/scenes/lowblowtober_11_staring/knee_v4.jpg",
        caption: "She presents a thought-provoking argument.",
      },
      {
        path: "assets/covers/lowblow_tober_11_staring_cover_v3.jpg",
        caption:
          "They both got a lot out of their discussion. She finally got a chance to put her self-defense lessons to good use. And he got a chance to learn how male birth control works, and what a vasectomy feels like.",
      },
    ],
  },
  {
    id: 56,
    order: 80,
    wordCount: 3105,
    title: "Lowblowtober 12: Slap",
    brutalityRating: 3,
    summary:
      "College can be a tough adjustment period for some students. Bullying dynamics from high school can often carry over. OverEasy has partnered with campus shops to sell stylish and fashionable OneNut cups for the young men too unwise to defend themselves from former high school bullies.",
    cover: "assets/covers/lowblow_tober_12_slap_cover_v59.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vQn-8fEFDvZIRTP9kwbq7OIE7GyZIdgqH3LwcyESIPR6ogTT0grGtKLkitCVV29mV_xhRRSLtzoSCgI/pub",
    characterIds: ["monique", "michael"],
    state: 2,
    releaseDate: "2026-10-12",
    series: { id: "lowblow-tober", order: 12 },
  },
  {
    id: 57,
    order: 70,
    wordCount: 2740,
    title: "Lowblowtober 13: Knee",
    brutalityRating: 3,
    summary:
      "INTRODUCTION TO MEDIA STUDIES: Modern media is about telling a story, engaging viewers, and having fun. Sign up today for a new course on pranks, feminism, male athletic injuries and more!",
    cover: "assets/covers/lowblow_tober_13_knee_cover_v7.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRaHs86VJIgkCLnUQBsjLxmCyKamMogymSzdDjlc2hW0qe23A-wjc4Xaqi1pK0U_Glxd2MOoW_MrJB3/pub",
    characterIds: ["izzie", "kaitlin", "harvey"],
    state: 2,
    releaseDate: "2026-10-13",
    series: { id: "lowblow-tober", order: 13 },
  },
  /**
   * Every released Lowblowtober story, in series order, as chapters.
   * `npm run sync` rebuilds assets/stories/58.md from the series. There is
   * no Google Doc for this entry. Release date follows the latest chapter.
   * The cover is the marked prompt poster, not a chapter cover, so sync
   * leaves it alone.
   */
  {
    id: 58,
    order: 60,
    wordCount: 15022,
    title: "Lowblowtober Collection",
    summary: "See #lowblowtober2026 on Twitter!",
    summaryUrl: "https://x.com/Barf_on_Squid/status/2095124787605442582",
    cover: "assets/covers/lowblowtober_collection_cover_v2.jpg",
    compileFromSeries: "lowblow-tober",
    characterIds: [],
    state: 2,
    releaseDate: "2026-10-13",
    series: { id: "lowblow-tober", order: 0 },
  },
  {
    id: 59,
    order: 40,
    wordCount: 43521,
    title: "Self Defense",
    brutalityRating: 3,
    summary:
      "Ben hopes helping Alyssa with her self-defense class will finally help her see him as more than just a friend. He wasn't expecting her to bring her boyfriend along, and he definitely wasn't expecting the level of pain the coach insists the girls learn to inflict in order to defend themselves. A soft sequel to Friendzoned, Andrea and Lucas, and Testy.",
    cover: "assets/covers/self_defense_cover_v24.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vSLu1Ryq-TXULrx1qTeuFPCXfkab5JYWMPRFSXIv8OEZGW32NcQkhzC-PUuq-3WwXdBJrodE9o1-aLF/pub",
    scenes: [
      {
        path: "assets/scenes/self_defense/ch04_alyssa_lucas_knee_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_alyssa_lucas_landing_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_alyssa_lucas_landing_v2.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_alyssa_lucas_overhead_draft_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_alyssa_lucas_overhead_v2.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_andrea_chad_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_bell_inset_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_kaitlin_lee_steven_pincer_v1.png",
        caption: "lorem ipsum",
      },
      {
        path: "assets/scenes/self_defense/ch04_kaitlin_steven_v1.png",
        caption: "lorem ipsum",
      },
    ],
    characterIds: [
      "ben",
      "lee",
      "alyssa",
      "chad",
      "andrea",
      "lucas",
      "steven",
      "kaitlin",
      "serena",
    ],
    state: 3,
    releaseDate: "2026-11-12",
    chaptersToPublish: 4,
    featureLatestChapter: true,
    chapterReleases: [
      {
        chapter: 1,
        title: "Chapter 1: Knees",
        releaseDate: "2026-11-12",
      },
      {
        chapter: 2,
        title: "Chapter 2: Squeezes",
        releaseDate: "2026-11-16",
      },
      {
        chapter: 3,
        title: "Chapter 3: Seven Testicles, Seven Days",
        releaseDate: "2026-11-20",
      },
      {
        chapter: 4,
        title: "Chapter 4: Sparring",
        releaseDate: "2026-12-30",
      },
    ],
    chapterShares: [
      {
        chapter: 2,
        cover: "assets/covers/self_defense_ch02_squeezes_v45.jpg",
        title: "Self Defense — Chapter 2: Squeezes",
        description:
          "The girls practice their squeezes. Chad volunteers for a demo. Ben receives some advice.",
      },
      {
        chapter: 3,
        cover: "assets/covers/self_defense_ch03_outside_gym_pastiche_v4.jpg",
        title: "Self Defense — Chapter 3: Seven Testicles, Seven Days",
        description: "Rigorous education has lasting effects.",
      },
      {
        chapter: 4,
        cover: "assets/covers/self_defense_ch04_cover_v8_alyssa_squeeze_lucas.jpg",
        title: "Self Defense — Chapter 4: Sparring",
        description:
          "The class spars for real. Alyssa draws Lucas, and Andrea asks for Chad.",
      },
    ],
  },
  {
    id: 60,
    order: 30,
    wordCount: 27129,
    title: "Mother Knows Best",
    brutalityRating: 4,
    summary:
      "Nineteen-year-old Alf still lives at home, unemployed, and far too interested in his mother's work as an OnlyFans model. After a particularly humiliating incident, she finally has enough. Between his very painful operation with Nurse Amy, and the delicious cruelty of Professor Coqtiz at Turgid U, she hopes he'll manage to get himself under control...or risk getting a couple more much more devastating operations.",
    cover: "assets/covers/mother_knows_best_cover_v5.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vT50vGJ6PioLhuOjvODf_eyzCMrY8MQ3WKp-vXIIRn7w6bIrrRTkXYj3IE1qYiTOaPYZKo3uvG9VMQj/pub",
    scenes: [
      {
        path: "assets/scenes/mother_knows_best/mkb_during_amy_trimming_v2.jpg",
        caption:
          "Dr. Amy holds up the first scrap of Alf's foreskin while Mom watches.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_after_amy_scraps_v4_clean_face.jpg",
        caption: "All done. Dr. Amy shows Alf everything she took.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_crystal_hall_jamie_jar_v1.jpg",
        caption:
          "Crystal laughs in the hall with her arm around Jamie, showing his jar off to the other girls.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_yumi_triple_castration_v8_bay.jpg",
        caption:
          "Nurse Yumi works a three-chair bay, jar raised, still finishing the boy in the middle.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_yumi_triple_castration_v10_gleeful.jpg",
        caption:
          "Yumi holds the specimen up by her cleavage, other hand still under the gown.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_yumi_triple_castration_v4_clinical.jpg",
        caption:
          "Yumi beams over a stirrup chair, jar in one hand, the other still working.",
      },
      {
        path: "assets/scenes/mother_knows_best/mkb_yumi_triple_castration_v5_trophy.jpg",
        caption:
          "Close trophy shot: Yumi pinches the specimen near her cleavage.",
      },
    ],
    characterIds: [
      "valerie",
      "alf",
      "amy",
      "coqtiz",
      "yumi",
      "jamie_splegham",
      "crystal",
      "nelson_masterson",
    ],
    state: 2,
    releaseDate: "2026-12-06",
    commission: true,
    subtitle: "Commissioned by anon",
    chapterShares: [
      {
        chapter: 1,
        cover: "assets/covers/mother_knows_best_cover_v5.jpg",
        title: "Mother Knows Best — Chapter 1: Mommy Issues",
      },
      {
        chapter: 2,
        cover: "assets/covers/mother_knows_best_ch02_clipped_clean_v2_bare.jpg",
        title: "Mother Knows Best — Chapter 2: Clipped clean",
      },
      {
        chapter: 3,
        cover: "assets/covers/mother_knows_best_ch03_turgid_u_v2.jpg",
        title: "Mother Knows Best — Chapter 3: Turgid U",
      },
      {
        chapter: 4,
        cover: "assets/covers/mother_knows_best_ch04_jamie_treatment_v1.jpg",
        title: "Mother Knows Best — Chapter 4: Jamie’s Treatment",
      },
      {
        chapter: 5,
        cover: "assets/covers/mother_knows_best_ch05_alfie_endures_v6.jpg",
        title: "Mother Knows Best — Chapter 5: Alfie Endures",
      },
      {
        chapter: 6,
        cover: "assets/covers/mother_knows_best_ch06_life_at_home_v10.jpg",
        title: "Mother Knows Best — Chapter 6: Life at Home",
      },
    ],
  },
  {
    id: 61,
    order: 20,
    wordCount: 588,
    title: "Andrea's New Jewelry",
    brutalityRating: 3,
    summary: "Andrea gets new jewelry.",
    cover: "assets/covers/andrea_new_jewelry_cover_v2.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vRdf-lBjg5c8WG1iloPWuXRNsDoyaGjKhtOTPF4XrfKt_bECF4SaxZuZS2--bDzGBdmllY63fdIZqk_/pub",
    characterIds: ["andrea", "lucas", "tamara"],
    state: 2,
    releaseDate: "2026-12-12",
    series: { id: "andrea-lucas", order: 3 },
  },
  {
    id: 63,
    order: 10,
    wordCount: 2725,
    title: "Unsown Seeds, Fallen Timber",
    brutalityRating: 5,
    summary:
      "Months ago, you asked Mrs. Boutwell to help you with your distracting libido, and your testicles are now floating in a jar in her desk. But she's noticed you're still having issues concentrating in class.",
    subtitle: "Commissioned by anon",
    cover: "assets/covers/unplanted_seeds_and_fallen_timber_cover_v2.jpg",
    driveUrl:
      "https://docs.google.com/document/d/e/2PACX-1vT8D2GDxWQifHlG9I8-dpxx3tjU5sitl6QAUORDRDFDXYKvAZ3VCb8kX50wThtn1F7cj9TLpT8ZP-iH/pub",
    state: 2,
    releaseDate: "2026-12-27",
    commission: true,
  },
];
