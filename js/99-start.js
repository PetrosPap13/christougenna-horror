// Εκκίνηση: τρέχει τελευταίο, αφού έχουν φορτωθεί όλα τα υπόλοιπα αρχεία.
loop();

// Δεύτερη είσοδος για δοκιμές: με ?prison στη διεύθυνση το παιχνίδι, μόλις πατηθεί το Play,
// προσπερνά την εισαγωγή και το σπίτι και ξεκινά κατευθείαν από το κελί της φυλακής.
if (/[?&]prison\b/.test(location.search)) {
  const t = setInterval(() => {
    if (state !== "play") return;
    clearInterval(t);
    try {
      if (INT.on) endIntro();
      startPrison();
    } catch (e) {
      console.error(e);
    }
  }, 200);
}
