"use strict"

/**
 * 
 * Start
 * 
 **/

window.addEventListener('load', () => {

    ajusteCabecalhoPaginaInicialSei();
    ajusteCabecalhoPaginaProcessoSei();

});


function ajusteCabecalhoPaginaInicialSei(){
    if(document.querySelector('#divControleProcessosConteudo'))
        document.querySelector('#divControleProcessosConteudo').style.marginTop = '30px';
}

function ajusteCabecalhoPaginaProcessoSei(){
    if(document.querySelector('#header'))
        document.querySelector('#header').style.marginTop = '30px';
}