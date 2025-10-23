import Manager from "./Manager.js";

export default class Silence {
  constructor(data) {
    this.manager = new Manager();

    console.log("Silence initialized");

    this.data = data;

    // let messageHTML = document.createElement("div");
    // messageHTML.classList.add('messageContainer')
    // messageHTML.classList.add(this.data.style);

    let textHTML = document.createElement("span");
    textHTML.classList.add("text");
    textHTML.classList.add(`text-${this.data.style}`);
    // textHTML.classList.add('text-pb-12')
    textHTML.innerText = this.data.message;

    // messageHTML.appendChild(textHTML)


    this.manager.chat.appendChild(textHTML);
  }
}
