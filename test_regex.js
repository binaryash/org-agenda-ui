
try {
    const r1 = /[#[]]/g;
    console.log("r1 is valid");
    console.log("[#A]".replace(r1, 'X'));
} catch (e) {
    console.log("r1 error:", e.message);
}

try {
    const r2 = /[\[\]#]/g;
    console.log("r2 is valid");
    console.log("[#A]".replace(r2, 'X'));
} catch (e) {
    console.log("r2 error:", e.message);
}
