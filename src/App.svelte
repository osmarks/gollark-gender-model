<style lang="sass">
    $dark: #2a2d34
    $bright: #eee

    @font-face
        font-family: 'osmarks-primary'
        font-style: normal
        font-weight: 400
        font-display: swap
        src: url('https://osmarks.net/assets/osmarks-primary.woff2') format('woff2')
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD

    @font-face
        font-family: 'osmarks-primary'
        font-style: normal
        font-weight: 600
        font-display: swap
        src: url('https://osmarks.net/assets/osmarks-primary.woff2') format('woff2')
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD

    .end-labels
        display: flex
        justify-content: space-between
        align-items: center
        font-size: 1.2em

    .axis-input
        width: 100%
        margin: 1rem 0

    .slider
        width: 100%

    #app
        max-width: 40em
        font-family: 'osmarks-primary', sans-serif

    h1, h2, h3
        border-bottom: 1px solid $dark
        padding-bottom: 2px
        font-weight: 600

    .question-index
        float: right

    button
        width: 100%
        border-radius: 0
        border: 1px solid $dark
        font-size: 1.5em
        padding: 0.5rem
        font-family: inherit
        background: $bright

    input[type=range]
        appearance: none
        font-size: 2em

    input[type=range]::-moz-range-track
        width: 100%
        height: 1em
        background: $bright
        border: 1px solid $dark

    input[type=range]::-moz-range-thumb
        background: $dark
        border-radius: 0
        width: 1em
        height: 1em
        border: 1px solid $dark

    input[type=range]::-webkit-slider-thumb
        background: $dark
        border-radius: 0
        width: 2rem
        height: 2rem
        border: 1px solid $dark
        appearance: none
        margin-top: -1px

    input[type=range]::-webkit-slider-runnable-track
        width: 100%
        height: 1em
        background: $bright
        border: 1px solid $dark

    \:global(body)
        margin: 0

    \:global(*)
        box-sizing: border-box

    #app
        padding: 8px
        height: 100vmin

    .flex-container
        display: flex
        flex-direction: column
        justify-content: flex-start

    @media (pointer: coarse)
        .flex-container
            height: 100%
            justify-content: space-between

        input[type=range]
            padding-left: 0.5em
            padding-right: 0.5em
            padding-bottom: 2em
            font-size: 2.5em

    .controls-help
        font-size: 0.8em

    p
        word-wrap: anywhere

    button
        margin-top: -1px
</style>

<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div id="app">
    <h1>gollark gender model</h1>
    <div class="flex-container">
        {#if questionIndex === null}
            <button on:click={start}>Start</button>
        {:else if questionIndex == questionsCopy.length - 1}
            <h2>Complete</h2>
            <p>Thank you for your cooperation. Your gender has been recorded.</p>
            <p>Your gender is: {genderSpec}. Why not tell your friends?</p>
            <button on:click={reset}>Reset gender</button>
            <button on:click={copyToClipboard}>Copy gender</button>
        {:else}
            <h2>{questionsCopy[questionIndex].header} <span class="question-index">{(questionIndex + 1)}/{questions.length}</span></h2>
            <div class="controls">
                <div class="slider">
                    <div class="end-labels">
                        <div class="label">{questionsCopy[questionIndex].negativeEnd}</div>
                        <div class="label">{questionsCopy[questionIndex].positiveEnd}</div>
                    </div>
                    <input type="range" min="-1" max="1" step="0.01" bind:value={questionsCopy[questionIndex].answer} class="axis-input" />
                </div>
                <button on:click={next}>Next</button>
                <p class="controls-help">Press Enter for next question. Press 123456789 to set slider.</p>
            </div>
        {/if}
    </div>
</div>

<svelte:window on:keydown={keydown} />

<script>
    import * as _ from "lodash"

    const titleCase = str => str.charAt(0).toUpperCase() + str.slice(1);

    const nonnegativeAdjectiveAxis = (noun, adjective) => ({
        header: titleCase(noun),
        negativeEnd: `Not ${adjective}`,
        positiveEnd: `Extremely ${adjective}`
    })

    const twoAdjectiveAxis = (noun, adj1, adj2) => ({
        header: titleCase(noun),
        negativeEnd: titleCase(adj1),
        positiveEnd: titleCase(adj2)
    })

    const twoAdjectiveAdjOnly = (adj1, adj2) => twoAdjectiveAxis(`${adj1}/${adj2}`, adj1, adj2)

    const axis = (noun, end1, end2) => ({
        header: titleCase(noun).trim(),
        negativeEnd: titleCase(end1),
        positiveEnd: titleCase(end2)
    })

    const percentAxis = noun => ({
        header: titleCase(noun),
        negativeEnd: "0%",
        positiveEnd: "100%"
    })

    const opinionAxis = noun => ({
        header: titleCase("opinion of " + noun),
        negativeEnd: "bad",
        positiveEnd: "good"
    })

    const questions = [
        nonnegativeAdjectiveAxis("maleness", "male"),
        nonnegativeAdjectiveAxis("femaleness", "female"),
        nonnegativeAdjectiveAxis("neuterness", "neuter"),
        twoAdjectiveAxis("profile picture leaning", "left-leaning", "right-leaning"),
        nonnegativeAdjectiveAxis("Likelihood of being subject of attack helicopter joke", "likely"),
        nonnegativeAdjectiveAxis("closetedness", "closeted"),
        axis("Level", "1", "100"),
        twoAdjectiveAxis("lawfulness alignment", "chaotic", "lawful"),
        twoAdjectiveAxis("evilness alignment", "evil", "good"),
        axis("strength", "0", "20"),
        axis("dexterity", "0", "20"),
        axis("constitution", "0", "20"),
        axis("intelligence", "0", "20"),
        axis("wisdom", "0", "20"),
        axis("charisma", "0", "20"),
        twoAdjectiveAxis("class", "lower", "upper"),
        twoAdjectiveAxis("political leaning", "left", "right"),
        twoAdjectiveAxis("political leaning", "authoritarian", "libertarian"),
        twoAdjectiveAxis("cultural leaning", "traditional", "progressive"),
        twoAdjectiveAdjOnly("top", "bottom"),
        twoAdjectiveAdjOnly("up", "down"),
        twoAdjectiveAdjOnly("strange", "charm"),
        nonnegativeAdjectiveAxis("defenestrability", "defenestrable"),
        twoAdjectiveAxis("sex", "no", "yes"),
        nonnegativeAdjectiveAxis("genderness", "genderful"),
        axis("music", "never", "always"),
        axis("charge", "-", "+"),
        twoAdjectiveAdjOnly("gamer", "furry"),
        axis(" pH", "0", "14"),
        twoAdjectiveAxis("temperature", "cold", "hot"),
        twoAdjectiveAxis("GDP per capita", "0", "2000000"),
        nonnegativeAdjectiveAxis("disillusionment", "disillusioned"),
        nonnegativeAdjectiveAxis("transparency", "transparent"),
        axis("blood sacrificed", "none", "lots"),
        twoAdjectiveAxis("goals", "realistic", "unrealistic"),
        percentAxis("luck"),
        percentAxis("skill"),
        percentAxis("concentrated power of will"),
        percentAxis("pleasure"),
        percentAxis("pain"),
        percentAxis("reason to remember the name"),
        opinionAxis("Homestuck"),
        twoAdjectiveAxis("archetype", "prep", "goth"),
        twoAdjectiveAxis("archetype", "jock", "nerd"),
        nonnegativeAdjectiveAxis("hunger", "hungry"),
        axis("DMs", "closed", "open"),
        axis("electrochemistry", "electrolysis", "battery"),
        nonnegativeAdjectiveAxis("materialism", "materialist"),
        nonnegativeAdjectiveAxis("spirituality", "spiritual"),
        twoAdjectiveAxis("theology", "atheistic", "theistic"),
        twoAdjectiveAdjOnly("dom", "sub"),
        twoAdjectiveAxis("mental health", "sane", "insane"),
        axis("mood", "sad", "happy"),
        nonnegativeAdjectiveAxis("esotericism", "esoteric"),
        axis("gender fluidity frequency", "low", "high"),
        axis("gender fluidity amplitude", "low", "high"),
        axis("gender certainty", "uncertain", "certain"),
        twoAdjectiveAxis("extraversion", "low", "high"),
        twoAdjectiveAxis("conscientiousness", "low", "high"),
        twoAdjectiveAxis("openness to experience", "low", "high"),
        twoAdjectiveAxis("neuroticism", "low", "high"),
        twoAdjectiveAxis("agreeableness", "low", "high"),
        twoAdjectiveAxis("office suite", "Microsoft Office", "Google Workspace"),
        axis("memory technology", "DDR", "HBM"),
        twoAdjectiveAdjOnly("talker", "listener"),
        twoAdjectiveAxis("optimizer family", "first-order", "second-order"),
        axis("learning rate", "0", "1"),
        opinionAxis("meditation"),
        twoAdjectiveAdjOnly("diffusion", "autoregression"),
        axis("batch size", "small", "large"),
        twoAdjectiveAdjOnly("decelerationist", "accelerationist"),
        twoAdjectiveAdjOnly("north", "south"),
        nonnegativeAdjectiveAxis("empathy", "empathic"),
        axis("bottleneck", "compute-bound", "memory-bound"),
        twoAdjectiveAdjOnly("primitivist", "transhumanist"),
        twoAdjectiveAxis("modernism", "premodern", "postmodern"),
        twoAdjectiveAdjOnly("lepton", "baryon"),
        nonnegativeAdjectiveAxis("attractiveness", "attractive"),
        axis("media format", "video", "text"),
        axis("serialization format", "XML", "JSON"),
        twoAdjectiveAxis("organization", "disorganized", "organized"),
        twoAdjectiveAxis("cleanliness", "dirty", "clean"),
        axis("formality", "high-fantasy novel", "Twitch chat"),
        axis("volume", "quiet", "loud"),
        nonnegativeAdjectiveAxis("antimemeticity", "antimemetic"),
        twoAdjectiveAdjOnly("striker", "grappler"),
        twoAdjectiveAdjOnly("sword", "spear"),
        axis("visual media style", "animated", "live-action"),
        axis("rats", "rationalists", "Rattus rattus"),
        twoAdjectiveAdjOnly("renter", "homeowner"),
        twoAdjectiveAdjOnly("hedged", "unhedged"),
        axis("dash type", "–", "—"),
        twoAdjectiveAdjOnly("DOOM", "Bad Apple"),
        axis("pronouns", "standard", "neo-"),
        axis("decision theory", "causal", "evidential"),
        twoAdjectiveAdjOnly("demonic", "angelic"),
        nonnegativeAdjectiveAxis("correctness", "correct"),
        twoAdjectiveAxis("impedance", "capacitor", "inductor"),
        twoAdjectiveAdjOnly("cybernetic", "biological"),
        axis("solution type", "analytic", "numerical"),
        axis("object", "comonad", "monad"),
        twoAdjectiveAdjOnly("bouba", "kiki"),
        axis("spaceship weapon type", "beam", "projectile"),
        axis("missile type", "guided", "unguided"),
        axis("asset allocation", "bonds", "equities"),
        axis("shorts", "high-cut", "low-cut"),
        axis("display technology", "self-emissive", "backlit"),
        twoAdjectiveAxis("location preference", "urban", "rural"),
        axis("god", "dead", "alive"),
        nonnegativeAdjectiveAxis("consciousness", "conscious"),
        twoAdjectiveAdjOnly("wife", "husband"),
        opinionAxis("space exploration"),
        twoAdjectiveAdjOnly("macro", "micro"),
        axis("link layer protocol", "Ethernet", "InfiniBand"),
        axis("transport protocol", "TCP", "UDP"),
        opinionAxis("wireheading"),
        axis("optionality", "basket of options", "options on a basket"),
        nonnegativeAdjectiveAxis("leverage", "levered"),
        twoAdjectiveAdjOnly("parallel", "serial"),
        axis("field", "magnetic", "electrical"),
        axis("chip type", "FPGA", "ASIC"),
        axis("doping", "p-type", "n-type"),
        axis("eyesight", "myopic", "hyperopic"),
        axis("nuclear reaction", "fission", "fusion"),
        axis("nucleic acid", "DNA", "RNA"),
        twoAdjectiveAdjOnly("physics", "mathematics"),
        axis("chemistry", "organic", "physical"),
        axis("organization", "centralized", "decentralized"),
        axis("collar", "blue", "white"),
        axis("socks", "ankle", "thigh-high"),
        axis("clothing fit", "loose", "tight"),
        twoAdjectiveAdjOnly("honor", "reason"),
        nonnegativeAdjectiveAxis("contractualism", "contractualist"),
        twoAdjectiveAxis("agency", "low", "high"),
        twoAdjectiveAdjOnly("train", "car"),
        axis("markets", "efficient", "inefficient"),
        axis("AI takeoff", "fast", "slow"),
        nonnegativeAdjectiveAxis("mortality", "mortal"),
        nonnegativeAdjectiveAxis("fearfulness", "fearful"),
        opinionAxis("goats"),
        nonnegativeAdjectiveAxis("replicability", "replicable"),
        axis("environmental", "destruction", "conservation"),
        axis("wake up", "early", "late"),
        nonnegativeAdjectiveAxis("boredom", "bored"),
        twoAdjectiveAxis("mental imagery", "lacking", "vivid"),
        axis("architecture", "Harvard", "von Neumann"),
        axis("instruction set type", "RISC", "CISC"),
        axis("chocolate preference", "white", "dark"),
        twoAdjectiveAdjOnly("deterministic", "randomized"),
        opinionAxis("Aella"),
        twoAdjectiveAxis("lighting", "dim", "bright"),
        twoAdjectiveAxis("theme", "dark", "light"),
        twoAdjectiveAxis("code style", "functional", "object-oriented"),
        axis("discounting", "hyperbolic", "exponential"),
        axis("time preference", "low", "high"),
        twoAdjectiveAdjOnly("unitary", "separate"),
        twoAdjectiveAxis("typing speed", "slow", "fast"),
        axis("-sum", "positive-", "negative-"),
        twoAdjectiveAdjOnly("smoke", "fire"),
        twoAdjectiveAdjOnly("credit", "debit"),
        twoAdjectiveAdjOnly("discrete", "continuous"),
        twoAdjectiveAdjOnly("algebra", "analysis"),
        twoAdjectiveAdjOnly("cooperate", "defect"),
        twoAdjectiveAdjOnly("lead", "follow"),
        nonnegativeAdjectiveAxis("magic", "magical"),
        twoAdjectiveAdjOnly("glass", "steel"),
        twoAdjectiveAdjOnly("summer", "winter"),
        twoAdjectiveAxis("mathematics", "pure", "applied"),
        twoAdjectiveAxis("game type", "parkour", "menus"),
        axis("Newcomb's paradox", "onebox", "twobox"),
        twoAdjectiveAdjOnly("goose", "gander")
    ]

    let questionIndex = null
    let questionsCopy = null
    let genderSpec = null
    let identifier = Math.random().toString(36).substring(2, 15) // randomish string

    const saveGender = () => {
        localStorage.setItem("gender", JSON.stringify({
            questions: questionsCopy,
            index: questionIndex,
            identifier
        }));
    }

    const start = () => {
        try {
            const stored = JSON.parse(localStorage.getItem("gender"));
            questionsCopy = stored?.questions
            questionIndex = stored?.index
            identifier = stored?.identifier || identifier
        } catch (e) {
            console.error("Could not load save:", e);
        }
        if (!questionsCopy) {
            questionIndex = 0;
            questionsCopy = _.shuffle(questions.map((x, i) => ({ ...x, answer: 0, i })));
        }
        if (questionIndex === questionsCopy.length - 1) {
            complete()
        }
    }

    const complete = () => {
        console.log("complete.")
        genderSpec = JSON.stringify(_.sortBy(questionsCopy, "i").map(x => x.answer))
        console.log(genderSpec)
    }

    const next = () => {
        const genderEntry = questionsCopy[questionIndex]
        fetch("/rsapi/submit-gender", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identifier,
                component: JSON.stringify([genderEntry.header, genderEntry.negativeEnd, genderEntry.positiveEnd]),
                value: genderEntry.answer
            })
        })
        questionIndex++
        if (questionIndex >= questions.length - 1) {
            complete()
            questionIndex = questions.length - 1
        }
        saveGender()
    }

    const reset = () => {
        localStorage.removeItem("gender")
        start()
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(genderSpec);
    }

    const keydown = ev => {
        if ("123456789".includes(ev.key)) {
            questionsCopy[questionIndex].answer = (parseInt(ev.key) - 5) / 4
        } else if (ev.key === "Enter" && ev.target.tagName !== "BUTTON") {
            next()
        }
    }
</script>
