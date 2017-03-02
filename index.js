var numberToWord = (function () {
     var lang = "ru";
     var result;
     var alg;

     function _init(l) {
          if (l != undefined)
               lang = l;
          alg = require("algorithms/" + lang);
     }

     function _getString() {
          return result.join(" ");
     }

     function _getArray() {
          return result;
     }

     return {
          init: function (lang) {
               _init(lang);
               return this;
          },
          convert: function (numb) {
               result = alg.convert(numb);
               return this;
          },
          getString: function () {
               return _getString();
          },
          getArray: function () {
               return _getArray();
          },
          setGender: function (gand) {
               if (alg.hasOwnProperty('setGender'))
                    alg.setGender(gand);
               return this;
          }
     };
})();

if (module.parent)
     module.exports = numberToWord;
else
     console.log(numberToWord.init('en').setGender().convert(25).getString());