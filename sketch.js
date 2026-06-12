//początkowe wpółrzędne punktów kontrolnych
let points = 
[
  { x: 400, y: 400 },
  { x: 500, y: 200 },
  { x: 700, y: 200 },
  { x: 800, y: 400 }
];

//początkowe wagi punktów kontrolnych
let weights = [1, 1, 1, 1];

let draggedIndex = -1;

function setup() 
{
  let canvas = createCanvas(windowWidth - 300, windowHeight - 10); //główny obszar rysowania
  canvas.parent("canvas-container");

  rebuildWeightSliders();

  document.getElementById("addPointBtn").addEventListener("click", addNewPoint);
  document.getElementById("deletePointBtn").addEventListener("click", deleteLastPoint);

  document.addEventListener("contextmenu", e => e.preventDefault());
}



function draw() 
{
  background(0);

  drawControlPolygon();
  drawRationalBezier();
  drawPoints();
}

//obsługa myszy
function mousePressed() 
{
  //przesuwanie punktu LPM
  if (mouseButton === LEFT) 
  {
    for (let i = 0; i < points.length; i++) {
      if (dist(mouseX, mouseY, points[i].x, points[i].y) < 10) 
      {
        draggedIndex = i;
        return;
      }
    }
  }

  //usuwanie punktu PPM
  if (mouseButton === RIGHT) 
  {
    for (let i = 0; i < points.length; i++) 
    {
      if (dist(mouseX, mouseY, points[i].x, points[i].y) < 10) 
      {
        if (points.length > 2) 
        {
          points.splice(i, 1);
          weights.splice(i, 1);
          rebuildWeightSliders();
        }
        return false;
      }
    }
  }
}

function mouseDragged() 
{
  if (draggedIndex !== -1) {
    points[draggedIndex].x = mouseX;
    points[draggedIndex].y = mouseY;
  }
}

function mouseReleased() 
{
  draggedIndex = -1;
}

//dodawanie nowego punktu kontrolnego - dodaje się 50px w prawo od ostatniego punktu
function addNewPoint() 
{
  let last = points[points.length - 1];

  points.push({ x: last.x + 50, y: last.y });
  weights.push(1);

  rebuildWeightSliders();
}

//usuwanie ostatniego punktu kontrolnego - można usunąć tylko jeśli jest więcej niż 2 punkty
function deleteLastPoint() 
{
  if (points.length > 2) {
    points.pop();
    weights.pop();
    rebuildWeightSliders();
  }
}

//funkcja do dynamicznego tworzenia suwaków wag dla każdego punktu kontrolnego
function rebuildWeightSliders() 
{
  let container = document.getElementById("weightSliders");
  container.innerHTML = "";

  for (let i = 0; i < weights.length; i++) 
    {
    let label = document.createElement("label");
    label.textContent = "Waga punktu " + i + ":";

    let slider = document.createElement("input");
    slider.type = "range";
    slider.min = "0.1";
    slider.max = "5";
    slider.step = "0.1";
    slider.value = weights[i];

    slider.addEventListener("input", () => {
      weights[i] = parseFloat(slider.value);
    });

    container.appendChild(label);
    container.appendChild(slider);
  }
}



function bernstein(i, n, t) 
{
  return newton(n, i) * pow(1 - t, n - i) * pow(t, i);
}

function newton(n, k) 
{
  return factorial(n) / (factorial(k) * factorial(n - k));
}

function factorial(n) 
{
  if (n === 0) return 1;
  let r = 1;
  for (let i = 1; i <= n; i++) r *= i;
  return r;
}

//rysowanie krzywej Beziera z uwzględnieniem wag
function drawRationalBezier() 
{
  stroke(255);
  strokeWeight(3);
  noFill();

  beginShape();
  for (let t = 0; t <= 1; t += 0.01) 
  {
    let numX = 0, numY = 0, den = 0;

    for (let i = 0; i < points.length; i++) 
    {
      let B = bernstein(i, points.length - 1, t);
      numX += weights[i] * points[i].x * B;
      numY += weights[i] * points[i].y * B;
      den += weights[i] * B;
    }

    vertex(numX / den, numY / den);
  }
  endShape();
}


//rysowanie punktów kontrolnych i linii między nimi
function drawControlPolygon() 
{
  stroke(150);
  strokeWeight(1);
  noFill();

  beginShape();
  for (let p of points) vertex(p.x, p.y);
  endShape();
}

function drawPoints() 
{
  fill(255);
  noStroke();
  textSize(16);
  textAlign(CENTER, BOTTOM);

  for (let i = 0; i < points.length; i++) {
    let p = points[i];

    // rysowanie punktu
    fill(255);
    circle(p.x, p.y, 12);

    // podpis punktu
    fill(255, 200, 0);
    text("P" + i, p.x, p.y - 10);
  }
}

