
(function() {

    let ctx = null;
    let stream = null;
    let analyser = null;
    let source = null;

    let running = false;
    let timer = null;
    let raf = null;

    let nextTime = 0;
    let step = 0;
    let expected = [];

    let lastAttack = -1;
    let previousRms = 0;

    let attacks = 0;
    let matched = 0;
    let errors = [];

    const $ = id => document.getElementById(id);

    function config() {
        return {
            bpm: Number($("bpmSlider").value),
            subdivision: Number($("subdivision").value),
            meter: $("meter").value
        };
    }

    function stepsPerBar() {
        const c = config();
        return Number(c.meter.split("/")[0]) * c.subdivision;
    }

    function renderBeats() {

        const total = stepsPerBar();

        $("beatTrack").innerHTML = "";

        for (let i=0; i<total; i++) {

            const dot = document.createElement("div");

            dot.className = "beat-dot";

            dot.textContent =
                i % config().subdivision === 0
                ? i/config().subdivision + 1
                : "&";

            $("beatTrack").appendChild(dot);
        }
    }

    function playClick(time, accent) {

        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.frequency.value =
            accent ? 1200 : 800;

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0.0001,time);

        gain.gain.exponentialRampToValueAtTime(
            accent ? 0.3 : 0.15,
            time+0.005
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            time+0.06
        );

        oscillator.start(time);
        oscillator.stop(time+0.07);
    }

    function scheduler() {

        const c = config();

        const interval =
            60/c.bpm/c.subdivision;

        const now = ctx.currentTime;

        while (nextTime < now+0.12) {

            const position = step % stepsPerBar();

            const mainBeat =
                position % c.subdivision === 0;

            const accent =
                position === 0;

            playClick(nextTime, mainBeat && accent);

            expected.push({
                time: nextTime,
                matched: false
            });

            const display = position;

            setTimeout(() => {

                if (!running) return;

                [...$("beatTrack").children]
                    .forEach((el,index) => {
                        el.classList.toggle(
                            "active",
                            index === display
                        );
                    });

            }, Math.max(0,(nextTime-now)*1000));

            nextTime += interval;
            step++;
        }

        expected = expected.filter(
            beat => beat.time > now-1.5
        );
    }

    async function enableMicrophone() {

        try {

            const device = $("audioDevice").value;

            stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    deviceId: device
                        ? {exact:device}
                        : undefined,
                    echoCancellation:false,
                    noiseSuppression:false,
                    autoGainControl:false
                }
            });

            if (!ctx) {
                ctx = new AudioContext();
            }

            await ctx.resume();

            source = ctx.createMediaStreamSource(stream);

            analyser = ctx.createAnalyser();

            analyser.fftSize = 2048;

            source.connect(analyser);

            $("micStatus").textContent =
                "Microphone connected ✓";

            $("micBtn").disabled = true;
            $("micOffBtn").disabled = false;

            const devices =
                await navigator.mediaDevices.enumerateDevices();

            $("audioDevice").innerHTML =
                '<option value="">Default input</option>';

            devices
                .filter(d => d.kind === "audioinput")
                .forEach(device => {

                    const option =
                        document.createElement("option");

                    option.value = device.deviceId;
                    option.textContent =
                        device.label || "Audio Input";

                    $("audioDevice").appendChild(option);
                });

            if(device) $("audioDevice").value = device;

        } catch(error) {

            $("micStatus").textContent =
                "Error: " + error.message;
        }
    }

    function detectAudio() {

        if (!running || !analyser) return;

        const buffer =
            new Float32Array(analyser.fftSize);

        analyser.getFloatTimeDomainData(buffer);

        let sum = 0;

        for (let i=0; i<buffer.length; i++) {
            sum += buffer[i]*buffer[i];
        }

        const rms = Math.sqrt(sum/buffer.length);

        $("inputMeter").style.width =
            Math.min(100,rms*500)+"%";

        const threshold =
            Number($("threshold").value)/1000;

        const now = ctx.currentTime;

        const attack =
            rms > threshold &&
            rms-previousRms > threshold*0.12;

        if (
            attack &&
            now-lastAttack > 0.085
        ) {
            lastAttack = now;
            registerAttack(now);
        }

        previousRms =
            previousRms*0.72 + rms*0.28;

        raf = requestAnimationFrame(detectAudio);
    }

    function registerAttack(time) {

        attacks++;

        let nearest = null;
        let distance = Infinity;

        expected.forEach(beat => {

            if (beat.matched) return;

            const d = Math.abs(time-beat.time);

            if (d < distance) {
                distance = d;
                nearest = beat;
            }
        });

        if (!nearest || distance > 0.22) {

            addHistory("Unmatched",0,"");

            $("feedback").textContent =
                "ไม่พบ Beat ที่ใกล้พอ";

            updateStats();

            return;
        }

        nearest.matched = true;

        const error =
            (time-nearest.time)*1000;

        errors.push(error);
        matched++;

        const abs = Math.abs(error);

        const label =
            abs <= 50 ? "Excellent" :
            abs <= 100 ? "Good" :
            error < 0 ? "Early" : "Late";

        const cls =
            abs <= 50 ? "good" :
            error < 0 ? "early" : "late";

        $("feedback").textContent =
            `${label} · ${error.toFixed(0)} ms`;

        addHistory(label,error,cls);

        updateStats();
    }

    function addHistory(label,error,cls) {

        const row =
            document.createElement("div");

        row.className = "history-row";

        const name =
            document.createElement("span");

        name.className = cls;
        name.textContent = label;

        const timing =
            document.createElement("span");

        timing.textContent =
            (error > 0 ? "+" : "") +
            error.toFixed(0)+" ms";

        row.append(name,timing);

        $("history").prepend(row);
    }

    function updateStats() {

        $("strumCount").textContent = attacks;

        if (!matched) return;

        const accurate =
            errors.filter(e => Math.abs(e)<=50).length;

        $("accuracy").textContent =
            (accurate/matched*100).toFixed(1)+"%";

        const average =
            errors.reduce((a,b)=>a+b,0)/matched;

        $("avgError").textContent =
            average.toFixed(0)+" ms";
    }

    async function start() {

        if (!analyser) {
            $("metronomeStatus").textContent =
                "กรุณาเปิดไมโครโฟนก่อน";
            return;
        }

        if (running) return;

        await ctx.resume();

        running = true;

        step = 0;
        expected = [];
        attacks = 0;
        matched = 0;
        errors = [];

        $("history").innerHTML = "";

        $("accuracy").textContent = "—";
        $("avgError").textContent = "—";
        $("strumCount").textContent = "0";

        nextTime = ctx.currentTime+0.15;

        timer = setInterval(scheduler,20);

        detectAudio();

        $("startBtn").disabled = true;
        $("stopBtn").disabled = false;
    }

    function stop() {

        running = false;

        clearInterval(timer);
        cancelAnimationFrame(raf);

        $("startBtn").disabled = false;
        $("stopBtn").disabled = true;
    }

    function disconnect() {

        if (stream) {
            stream.getTracks().forEach(t=>t.stop());
        }

        stream = null;
        analyser = null;
        source = null;

        $("micStatus").textContent =
            "Microphone disconnected";

        $("micBtn").disabled = false;
        $("micOffBtn").disabled = true;
    }

    $("micBtn").addEventListener("click",enableMicrophone);
    $("micOffBtn").addEventListener("click",disconnect);

    $("startBtn").addEventListener("click",start);
    $("stopBtn").addEventListener("click",stop);

    $("meter").addEventListener("change",renderBeats);
    $("subdivision").addEventListener("change",renderBeats);

    $("bpmSlider").addEventListener("input",()=>{
        $("bpmValue").textContent =
            $("bpmSlider").value;
    });

    $("bpmDown").addEventListener("click",()=>{
        $("bpmSlider").stepDown();
        $("bpmSlider").dispatchEvent(new Event("input"));
    });

    $("bpmUp").addEventListener("click",()=>{
        $("bpmSlider").stepUp();
        $("bpmSlider").dispatchEvent(new Event("input"));
    });

    $("threshold").addEventListener("input",e=>{
        $("thresholdValue").textContent =
            (Number(e.target.value)/1000).toFixed(3);
    });

    $("clearHistory").addEventListener("click",()=>{
        $("history").innerHTML = "";
    });

    renderBeats();

})();
