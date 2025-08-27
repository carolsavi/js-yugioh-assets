//mapear tudo que for chamar

const state = {
  //obj de objetos pra salvar os dados
  score: {
    playerScore: 0,
    computerScore: 0,
    scoreBox: document.getElementById("score_points"),
  },
  cardSprites: {
    avatar: document.getElementById("card-image"),
    name: document.getElementById("card-name"),
    type: document.getElementById("card-type"),
  },
  fieldCards: {
    player: document.getElementById("player-field-card"),
    computer: document.getElementById("computer-field-card"),
  },
  actions: {
    button: document.getElementById("next-duel"),
  },
  playerSides: {
    player1: "player-cards",
    player1BOX: document.querySelector("#player-cards"),
    computer: "computer-cards",
    computerBOX: document.querySelector("#computer-cards"),
  },
};

const pathImages = "./src/assets/icons/";
const cardData = [
  //vetor com objetos para cada carta
  //img das cartas - enumerar os png, como nao tem banco de dados
  {
    id: 0,
    name: "Blue Eyes White Dragon",
    type: "Paper",
    img: `${pathImages}dragon.png`,
    WinOf: [1], //id de quem a carta vence
    LoseOf: [2], //id de quem a carta perde
  },
  {
    id: 1,
    name: "Dark Magician",
    type: "Stone",
    img: `${pathImages}magician.png`,
    WinOf: [2], //id de quem a carta vence
    LoseOf: [0], //id de quem a carta perde
  },
  {
    id: 2,
    name: "Exodia",
    type: "Scissors",
    img: `${pathImages}exodia.png`,
    WinOf: [0], //id de quem a carta vence
    LoseOf: [1], //id de quem a carta perde
  },
];

//mais facil por todas as chamadas das funcoes e depois descrever elas, para pensar o que é preciso para o programa

async function getRandomCardId() {
  //serve um id aleatorio
  const randomIndex = Math.floor(Math.random() * cardData.length); //gera aleatorio com base na quantidade de cartas que existem no carddata
  return cardData[randomIndex].id;
}

async function createCardImage(IdCard, fieldSide) {
  const cardImage = document.createElement("img"); //cria elemento da tag escrita
  cardImage.setAttribute("height", "100px");
  cardImage.setAttribute("src", "./src/assets/icons/card-back.png"); //está criando a tag img dinamicamente
  cardImage.setAttribute("data-id", IdCard);
  cardImage.classList.add("card");

  //a carta só pode ser clicavel se estiver do lado do player e nao do pc
  if (fieldSide === state.playerSides.player1) {
    cardImage.addEventListener("mouseover", () => {
      //quando faz hover com o mouse mostra a carta no container esquerdo
      drawSelectCard(IdCard);
    });

    cardImage.addEventListener(
      "click",
      () => {
        //no click faz a função
        setCardsField(cardImage.getAttribute("data-id"));
      } //poe a carta no campo (field)
    );
  }
  return cardImage;
}

async function setCardsField(cardId) {
  await removeAllCardsImages(); //remove todas cartas antes

  let computerCardId = await getRandomCardId();

  await showHiddenCardFieldsImages(true);

  await hiddenCardDetails();

  await drawCardsInField(cardId, computerCardId);

  let duelResults = await checkDuelResults(cardId, computerCardId);

  await updateScore();
  await drawButton(duelResults);
}

async function drawCardsInField(cardId, computerCardId) {
  state.fieldCards.player.src = cardData[cardId].img;
  state.fieldCards.computer.src = cardData[computerCardId].img;
}

async function showHiddenCardFieldsImages(value) {
  if (value === true) {
    state.fieldCards.player.style.display = "block";
    state.fieldCards.computer.style.display = "block";
  }
  if (value === false) {
    state.fieldCards.player.style.display = "none";
    state.fieldCards.computer.style.display = "none";
  }
}

async function hiddenCardDetails() {
  state.cardSprites.avatar.src = "";
  state.cardSprites.name.innerText = "";
  state.cardSprites.type.innerText = "";
}

async function removeAllCardsImages() {
  let { computerBOX, player1BOX } = state.playerSides; //pega todas cartas do jogador e pc
  let imgElements = computerBOX.querySelectorAll("img"); //seleciona as img
  imgElements.forEach((img) => img.remove());
  imgElements = player1BOX.querySelectorAll("img"); //remove as imgs

  imgElements.forEach((img) => img.remove());
}

async function checkDuelResults(playerCardId, computerCardId) {
  let duelResults = "DRAW";
  let playerCard = cardData[playerCardId];

  if (playerCard.WinOf.includes(computerCardId)) {
    duelResults = "WIN";
    state.score.playerScore++;
  }

  if (playerCard.LoseOf.includes(computerCardId)) {
    duelResults = "LOSE";
    state.score.computerScore++;
  }

  await playAudio(duelResults);
  return duelResults;
}

async function resetDuel() {
  state.cardSprites.avatar.src = "";
  state.actions.button.style.display = "none";
  state.fieldCards.player.style.display = "none";
  state.fieldCards.computer.style.display = "none";

  init();
}

async function playAudio(status) {
  const audio = new Audio(`./src/assets/audios/${status}.wav`);
  try {
    audio.play();
  } catch {}
}

async function updateScore() {
  state.score.scoreBox.innerText = `Win: ${state.score.playerScore} | Lose: ${state.score.computerScore}`;
}

async function drawButton(text) {
  state.actions.button.innerText = text;
  state.actions.button.style.display = "block";
}

async function drawSelectCard(index) {
  state.cardSprites.avatar.src = cardData[index].img;
  state.cardSprites.name.innerText = cardData[index].name;
  state.cardSprites.type.innerText = "Attribute : " + cardData[index].type;
}

async function drawCards(cardNumbers, fieldSide) {
  //sortear cartas
  for (let i = 0; i < cardNumbers; i++) {
    const randomIdCard = await getRandomCardId();
    const cardImage = await createCardImage(randomIdCard, fieldSide);

    document.getElementById(fieldSide).appendChild(cardImage); //pega o id aleatorio e img
  }
}

function init() {
  showHiddenCardFieldsImages(false);
  //sortear cartas
  drawCards(5, state.playerSides.player1);
  drawCards(5, state.playerSides.computer);

  const bgm = document.getElementById("bgm");
  bgm.play();
}

init(); //primeira funcao a ser inicializada sempre
