// ================================
// Smart Traffic Monitoring System
// ================================

// Replace with your OpenRouteService API Key
const API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImIxY2IzNjUwZDUwZTRhODBiNzJhNTczMWVjM2EzZTE0IiwiaCI6Im11cm11cjY0In0=";

let map;
let routeLayer;
let startMarker;
let endMarker;

let trafficLevels = [
    "Low",
    "Medium",
    "High"
];

let pollutionLevels = [
    "Low",
    "Moderate",
    "High"
];

// ================================
// Initialize Map
// ================================

function initMap(){

    map = L.map("map").setView([20,0],2);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom:19,
            attribution:"© OpenStreetMap"
        }
    ).addTo(map);

}

window.onload = initMap;
// ==================================
// Geocode Address
// ==================================

async function geocode(place){

    const url =
`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`;

    const response = await fetch(url);

    const data = await response.json();

    if(data.length===0){

        alert("Location not found : " + place);

        return null;

    }

    return [

        parseFloat(data[0].lat),

        parseFloat(data[0].lon)

    ];

}
// ==================================
// Button Click
// ==================================

document
.getElementById("findRoute")
.addEventListener(

"click",

async function(){

const source=document
.getElementById("from")
.value;

const destination=document
.getElementById("to")
.value;

if(source=="" || destination==""){

alert("Enter Source and Destination");

return;

}

const start=await geocode(source);

const end=await geocode(destination);

if(start==null || end==null){

return;

}

drawRoute(start,end);

}

);
// =========================================
// Draw Route using OpenRouteService
// =========================================

async function drawRoute(start,end){

    // Remove previous route
    if(routeLayer){
        map.removeLayer(routeLayer);
    }

    if(startMarker){
        map.removeLayer(startMarker);
    }

    if(endMarker){
        map.removeLayer(endMarker);
    }

    startMarker = L.marker(start).addTo(map);

    endMarker = L.marker(end).addTo(map);

    const url =
    "https://api.openrouteservice.org/v2/directions/driving-car/geojson";

    const body = {

        coordinates:[
            [start[1],start[0]],
            [end[1],end[0]]
        ]

    };

    const response = await fetch(url,{

        method:"POST",

        headers:{

            "Authorization":API_KEY,

            "Content-Type":"application/json"

        },

        body:JSON.stringify(body)

    });

    const data = await response.json();

    if(!data.features){

        alert("Unable to calculate route.");

        return;

    }

    routeLayer = L.geoJSON(data,{
        style:{
            color:"blue",
            weight:6
        }
    }).addTo(map);

    map.fitBounds(routeLayer.getBounds());

    updateTravelDetails(data);

}
// =========================================
// Distance, Time & Directions
// =========================================

function updateTravelDetails(data){
    showDirections(data);
    const summary =
    data.features[0].properties.summary;

    const distance =
    (summary.distance/1000).toFixed(2);

    const duration =
    (summary.duration/60).toFixed(1);

    document.getElementById("distance").innerHTML =
    distance + " km";

    document.getElementById("duration").innerHTML =
    duration + " mins";

    // Simulated traffic
    let traffic =
    trafficLevels[
    Math.floor(Math.random()*trafficLevels.length)];

    document.getElementById("traffic").innerHTML =
    traffic;

    // Simulated pollution
    let pollution =
    pollutionLevels[
    Math.floor(Math.random()*pollutionLevels.length)];

    document.getElementById("pollution").innerHTML =
    pollution;

    // Recommendation

    if(traffic=="Low"){

        document.getElementById("recommendation").innerHTML =
        "✅ Recommended Route";

    }

    else if(traffic=="Medium"){

        document.getElementById("recommendation").innerHTML =
        "⚠ Moderate Traffic";

    }

    else{

        document.getElementById("recommendation").innerHTML =
        "❌ Heavy Traffic";

    }

    showDirections(data);

}
// =========================================
// Turn By Turn Directions
// =========================================

function showDirections(data){

    let html="";

    const steps =
    data.features[0]
    .properties.segments[0].steps;

    steps.forEach(step=>{

        html +=

        `<li>

        ${step.instruction}

        <br>

        <small>

        ${(step.distance/1000).toFixed(2)} km

        </small>

        </li>`;

    });

    document.getElementById("directions").innerHTML =
    html;

}
// =========================================
// Smart Route Analysis
// =========================================

function calculateCO2(distance){

    // Average petrol car emits 120 g/km
    return Math.round(distance * 120);

}

function calculateScore(distance,time,traffic){

    let score = 100;

    score -= distance;

    score -= time/2;

    if(traffic=="Medium") score-=15;

    if(traffic=="High") score-=30;

    return Math.round(score);

}
// =========================================
// Display Route Cards
// =========================================

function displayRoutes(distance,time){

    const routeList =
    document.getElementById("routeList");

    routeList.innerHTML="";

    let bestScore=-1;
    let bestRoute="";

    const trafficData=[
        "Low",
        "Medium",
        "High"
    ];

    for(let i=1;i<=3;i++){

        let traffic =
        trafficData[Math.floor(Math.random()*3)];

        let pollution =
        Math.floor(Math.random()*60)+20;

        let co2 =
        calculateCO2(distance+i);

        let score =
        calculateScore(distance+i,time+i*3,traffic);

        if(score>bestScore){

            bestScore=score;

            bestRoute="Route "+String.fromCharCode(64+i);

        }

        let color="green";

        if(traffic=="Medium")
            color="orange";

        if(traffic=="High")
            color="red";

        routeList.innerHTML +=

        `

        <div class="routeCard">

        <h3>${bestRoute=="Route "+String.fromCharCode(64+i)?"⭐ ":""}

        Route ${String.fromCharCode(64+i)}

        </h3>

        <p><b>Distance :</b>

        ${(distance+i).toFixed(1)} km</p>

        <p><b>Time :</b>

        ${(time+i*3).toFixed(0)} mins</p>

        <p><b>Traffic :</b>

        <span class="${color}">${traffic}</span></p>

        <p><b>Pollution :</b>

        ${pollution} AQI</p>

        <p><b>CO₂ :</b>

        ${co2} g</p>

        <p><b>Smart Score :</b>

        ${score}</p>

        </div>

        `;

    }

    document.getElementById("recommendation").innerHTML=

    `

    <h3 style="color:green">

    ${bestRoute}

    </h3>

    <p>

    Highest Smart Score

    </p>

    `;

}
displayRoutes(

parseFloat(distance),

parseFloat(duration)

);
