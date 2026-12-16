window.NOTE_NAMES = [
    "C", "C#", "D", "Eb", "E", "F",
    "F#", "G", "Ab", "A", "Bb", "B"
];

window.CHORD_TYPES = [
    {name:"Major",suffix:"",intervals:[0,4,7],labels:["1","3","5"]},
    {name:"Minor",suffix:"m",intervals:[0,3,7],labels:["1","b3","5"]},
    {name:"Diminished",suffix:"dim",intervals:[0,3,6],labels:["1","b3","b5"]},
    {name:"Augmented",suffix:"aug",intervals:[0,4,8],labels:["1","3","#5"]},
    {name:"Sus2",suffix:"sus2",intervals:[0,2,7],labels:["1","2","5"]},
    {name:"Sus4",suffix:"sus4",intervals:[0,5,7],labels:["1","4","5"]},
    {name:"Major 7",suffix:"maj7",intervals:[0,4,7,11],labels:["1","3","5","7"]},
    {name:"Minor 7",suffix:"m7",intervals:[0,3,7,10],labels:["1","b3","5","b7"]},
    {name:"Dominant 7",suffix:"7",intervals:[0,4,7,10],labels:["1","3","5","b7"]},
    {name:"Add 9",suffix:"add9",intervals:[0,4,7,14],labels:["1","3","5","9"]},
    {name:"9",suffix:"9",intervals:[0,4,7,10,14],labels:["1","3","5","b7","9"]},
    {name:"Major 9",suffix:"maj9",intervals:[0,4,7,11,14],labels:["1","3","5","7","9"]},
    {name:"Minor 9",suffix:"m9",intervals:[0,3,7,10,14],labels:["1","b3","5","b7","9"]},
    {name:"7b9",suffix:"7b9",intervals:[0,4,7,10,13],labels:["1","3","5","b7","b9"]},
    {name:"7#9",suffix:"7#9",intervals:[0,4,7,10,15],labels:["1","3","5","b7","#9"]},
    {name:"Minor 11",suffix:"m11",intervals:[0,3,7,10,14,17],labels:["1","b3","5","b7","9","11"]},
    {name:"13",suffix:"13",intervals:[0,4,7,10,14,21],labels:["1","3","5","b7","9","13"]},
    {name:"Major 13",suffix:"maj13",intervals:[0,4,7,11,14,21],labels:["1","3","5","7","9","13"]}
];
