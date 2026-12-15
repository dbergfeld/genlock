/* GENLOCK production layer: generated from src/production by tools/build.mjs. Do not edit by hand. Includes qrcode-generator (c) Kazuhiko Arase, MIT licence. */
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/qrcode-generator/qrcode.js
  var require_qrcode = __commonJS({
    "node_modules/qrcode-generator/qrcode.js"(exports, module) {
      var qrcode2 = function() {
        var qrcode3 = function(typeNumber, errorCorrectionLevel) {
          var PAD0 = 236;
          var PAD1 = 17;
          var _typeNumber = typeNumber;
          var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
          var _modules = null;
          var _moduleCount = 0;
          var _dataCache = null;
          var _dataList = [];
          var _this = {};
          var makeImpl = function(test, maskPattern) {
            _moduleCount = _typeNumber * 4 + 17;
            _modules = function(moduleCount) {
              var modules = new Array(moduleCount);
              for (var row = 0; row < moduleCount; row += 1) {
                modules[row] = new Array(moduleCount);
                for (var col = 0; col < moduleCount; col += 1) {
                  modules[row][col] = null;
                }
              }
              return modules;
            }(_moduleCount);
            setupPositionProbePattern(0, 0);
            setupPositionProbePattern(_moduleCount - 7, 0);
            setupPositionProbePattern(0, _moduleCount - 7);
            setupPositionAdjustPattern();
            setupTimingPattern();
            setupTypeInfo(test, maskPattern);
            if (_typeNumber >= 7) {
              setupTypeNumber(test);
            }
            if (_dataCache == null) {
              _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
            }
            mapData(_dataCache, maskPattern);
          };
          var setupPositionProbePattern = function(row, col) {
            for (var r = -1; r <= 7; r += 1) {
              if (row + r <= -1 || _moduleCount <= row + r) continue;
              for (var c = -1; c <= 7; c += 1) {
                if (col + c <= -1 || _moduleCount <= col + c) continue;
                if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                  _modules[row + r][col + c] = true;
                } else {
                  _modules[row + r][col + c] = false;
                }
              }
            }
          };
          var getBestMaskPattern = function() {
            var minLostPoint = 0;
            var pattern = 0;
            for (var i = 0; i < 8; i += 1) {
              makeImpl(true, i);
              var lostPoint = QRUtil.getLostPoint(_this);
              if (i == 0 || minLostPoint > lostPoint) {
                minLostPoint = lostPoint;
                pattern = i;
              }
            }
            return pattern;
          };
          var setupTimingPattern = function() {
            for (var r = 8; r < _moduleCount - 8; r += 1) {
              if (_modules[r][6] != null) {
                continue;
              }
              _modules[r][6] = r % 2 == 0;
            }
            for (var c = 8; c < _moduleCount - 8; c += 1) {
              if (_modules[6][c] != null) {
                continue;
              }
              _modules[6][c] = c % 2 == 0;
            }
          };
          var setupPositionAdjustPattern = function() {
            var pos = QRUtil.getPatternPosition(_typeNumber);
            for (var i = 0; i < pos.length; i += 1) {
              for (var j = 0; j < pos.length; j += 1) {
                var row = pos[i];
                var col = pos[j];
                if (_modules[row][col] != null) {
                  continue;
                }
                for (var r = -2; r <= 2; r += 1) {
                  for (var c = -2; c <= 2; c += 1) {
                    if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                      _modules[row + r][col + c] = true;
                    } else {
                      _modules[row + r][col + c] = false;
                    }
                  }
                }
              }
            }
          };
          var setupTypeNumber = function(test) {
            var bits = QRUtil.getBCHTypeNumber(_typeNumber);
            for (var i = 0; i < 18; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
            }
            for (var i = 0; i < 18; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
            }
          };
          var setupTypeInfo = function(test, maskPattern) {
            var data = _errorCorrectionLevel << 3 | maskPattern;
            var bits = QRUtil.getBCHTypeInfo(data);
            for (var i = 0; i < 15; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              if (i < 6) {
                _modules[i][8] = mod;
              } else if (i < 8) {
                _modules[i + 1][8] = mod;
              } else {
                _modules[_moduleCount - 15 + i][8] = mod;
              }
            }
            for (var i = 0; i < 15; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              if (i < 8) {
                _modules[8][_moduleCount - i - 1] = mod;
              } else if (i < 9) {
                _modules[8][15 - i - 1 + 1] = mod;
              } else {
                _modules[8][15 - i - 1] = mod;
              }
            }
            _modules[_moduleCount - 8][8] = !test;
          };
          var mapData = function(data, maskPattern) {
            var inc = -1;
            var row = _moduleCount - 1;
            var bitIndex = 7;
            var byteIndex = 0;
            var maskFunc = QRUtil.getMaskFunction(maskPattern);
            for (var col = _moduleCount - 1; col > 0; col -= 2) {
              if (col == 6) col -= 1;
              while (true) {
                for (var c = 0; c < 2; c += 1) {
                  if (_modules[row][col - c] == null) {
                    var dark = false;
                    if (byteIndex < data.length) {
                      dark = (data[byteIndex] >>> bitIndex & 1) == 1;
                    }
                    var mask = maskFunc(row, col - c);
                    if (mask) {
                      dark = !dark;
                    }
                    _modules[row][col - c] = dark;
                    bitIndex -= 1;
                    if (bitIndex == -1) {
                      byteIndex += 1;
                      bitIndex = 7;
                    }
                  }
                }
                row += inc;
                if (row < 0 || _moduleCount <= row) {
                  row -= inc;
                  inc = -inc;
                  break;
                }
              }
            }
          };
          var createBytes = function(buffer, rsBlocks) {
            var offset = 0;
            var maxDcCount = 0;
            var maxEcCount = 0;
            var dcdata = new Array(rsBlocks.length);
            var ecdata = new Array(rsBlocks.length);
            for (var r = 0; r < rsBlocks.length; r += 1) {
              var dcCount = rsBlocks[r].dataCount;
              var ecCount = rsBlocks[r].totalCount - dcCount;
              maxDcCount = Math.max(maxDcCount, dcCount);
              maxEcCount = Math.max(maxEcCount, ecCount);
              dcdata[r] = new Array(dcCount);
              for (var i = 0; i < dcdata[r].length; i += 1) {
                dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
              }
              offset += dcCount;
              var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
              var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
              var modPoly = rawPoly.mod(rsPoly);
              ecdata[r] = new Array(rsPoly.getLength() - 1);
              for (var i = 0; i < ecdata[r].length; i += 1) {
                var modIndex = i + modPoly.getLength() - ecdata[r].length;
                ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
              }
            }
            var totalCodeCount = 0;
            for (var i = 0; i < rsBlocks.length; i += 1) {
              totalCodeCount += rsBlocks[i].totalCount;
            }
            var data = new Array(totalCodeCount);
            var index = 0;
            for (var i = 0; i < maxDcCount; i += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i < dcdata[r].length) {
                  data[index] = dcdata[r][i];
                  index += 1;
                }
              }
            }
            for (var i = 0; i < maxEcCount; i += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i < ecdata[r].length) {
                  data[index] = ecdata[r][i];
                  index += 1;
                }
              }
            }
            return data;
          };
          var createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
            var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
            var buffer = qrBitBuffer();
            for (var i = 0; i < dataList.length; i += 1) {
              var data = dataList[i];
              buffer.put(data.getMode(), 4);
              buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
              data.write(buffer);
            }
            var totalDataCount = 0;
            for (var i = 0; i < rsBlocks.length; i += 1) {
              totalDataCount += rsBlocks[i].dataCount;
            }
            if (buffer.getLengthInBits() > totalDataCount * 8) {
              throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
            }
            if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
              buffer.put(0, 4);
            }
            while (buffer.getLengthInBits() % 8 != 0) {
              buffer.putBit(false);
            }
            while (true) {
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD0, 8);
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD1, 8);
            }
            return createBytes(buffer, rsBlocks);
          };
          _this.addData = function(data, mode) {
            mode = mode || "Byte";
            var newData = null;
            switch (mode) {
              case "Numeric":
                newData = qrNumber(data);
                break;
              case "Alphanumeric":
                newData = qrAlphaNum(data);
                break;
              case "Byte":
                newData = qr8BitByte(data);
                break;
              case "Kanji":
                newData = qrKanji(data);
                break;
              default:
                throw "mode:" + mode;
            }
            _dataList.push(newData);
            _dataCache = null;
          };
          _this.isDark = function(row, col) {
            if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
              throw row + "," + col;
            }
            return _modules[row][col];
          };
          _this.getModuleCount = function() {
            return _moduleCount;
          };
          _this.make = function() {
            if (_typeNumber < 1) {
              var typeNumber2 = 1;
              for (; typeNumber2 < 40; typeNumber2++) {
                var rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
                var buffer = qrBitBuffer();
                for (var i = 0; i < _dataList.length; i++) {
                  var data = _dataList[i];
                  buffer.put(data.getMode(), 4);
                  buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
                  data.write(buffer);
                }
                var totalDataCount = 0;
                for (var i = 0; i < rsBlocks.length; i++) {
                  totalDataCount += rsBlocks[i].dataCount;
                }
                if (buffer.getLengthInBits() <= totalDataCount * 8) {
                  break;
                }
              }
              _typeNumber = typeNumber2;
            }
            makeImpl(false, getBestMaskPattern());
          };
          _this.createTableTag = function(cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var qrHtml = "";
            qrHtml += '<table style="';
            qrHtml += " border-width: 0px; border-style: none;";
            qrHtml += " border-collapse: collapse;";
            qrHtml += " padding: 0px; margin: " + margin + "px;";
            qrHtml += '">';
            qrHtml += "<tbody>";
            for (var r = 0; r < _this.getModuleCount(); r += 1) {
              qrHtml += "<tr>";
              for (var c = 0; c < _this.getModuleCount(); c += 1) {
                qrHtml += '<td style="';
                qrHtml += " border-width: 0px; border-style: none;";
                qrHtml += " border-collapse: collapse;";
                qrHtml += " padding: 0px; margin: 0px;";
                qrHtml += " width: " + cellSize + "px;";
                qrHtml += " height: " + cellSize + "px;";
                qrHtml += " background-color: ";
                qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
                qrHtml += ";";
                qrHtml += '"/>';
              }
              qrHtml += "</tr>";
            }
            qrHtml += "</tbody>";
            qrHtml += "</table>";
            return qrHtml;
          };
          _this.createSvgTag = function(cellSize, margin, alt, title) {
            var opts = {};
            if (typeof arguments[0] == "object") {
              opts = arguments[0];
              cellSize = opts.cellSize;
              margin = opts.margin;
              alt = opts.alt;
              title = opts.title;
            }
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            alt = typeof alt === "string" ? { text: alt } : alt || {};
            alt.text = alt.text || null;
            alt.id = alt.text ? alt.id || "qrcode-description" : null;
            title = typeof title === "string" ? { text: title } : title || {};
            title.text = title.text || null;
            title.id = title.text ? title.id || "qrcode-title" : null;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var c, mc, r, mr, qrSvg2 = "", rect;
            rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
            qrSvg2 += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
            qrSvg2 += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
            qrSvg2 += ' viewBox="0 0 ' + size + " " + size + '" ';
            qrSvg2 += ' preserveAspectRatio="xMinYMin meet"';
            qrSvg2 += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
            qrSvg2 += ">";
            qrSvg2 += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
            qrSvg2 += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
            qrSvg2 += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
            qrSvg2 += '<path d="';
            for (r = 0; r < _this.getModuleCount(); r += 1) {
              mr = r * cellSize + margin;
              for (c = 0; c < _this.getModuleCount(); c += 1) {
                if (_this.isDark(r, c)) {
                  mc = c * cellSize + margin;
                  qrSvg2 += "M" + mc + "," + mr + rect;
                }
              }
            }
            qrSvg2 += '" stroke="transparent" fill="black"/>';
            qrSvg2 += "</svg>";
            return qrSvg2;
          };
          _this.createDataURL = function(cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            return createDataURL(size, size, function(x2, y) {
              if (min <= x2 && x2 < max && min <= y && y < max) {
                var c = Math.floor((x2 - min) / cellSize);
                var r = Math.floor((y - min) / cellSize);
                return _this.isDark(r, c) ? 0 : 1;
              } else {
                return 1;
              }
            });
          };
          _this.createImgTag = function(cellSize, margin, alt) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var img = "";
            img += "<img";
            img += ' src="';
            img += _this.createDataURL(cellSize, margin);
            img += '"';
            img += ' width="';
            img += size;
            img += '"';
            img += ' height="';
            img += size;
            img += '"';
            if (alt) {
              img += ' alt="';
              img += escapeXml(alt);
              img += '"';
            }
            img += "/>";
            return img;
          };
          var escapeXml = function(s) {
            var escaped = "";
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charAt(i);
              switch (c) {
                case "<":
                  escaped += "&lt;";
                  break;
                case ">":
                  escaped += "&gt;";
                  break;
                case "&":
                  escaped += "&amp;";
                  break;
                case '"':
                  escaped += "&quot;";
                  break;
                default:
                  escaped += c;
                  break;
              }
            }
            return escaped;
          };
          var _createHalfASCII = function(margin) {
            var cellSize = 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            var y, x2, r1, r2, p;
            var blocks = {
              "\u2588\u2588": "\u2588",
              "\u2588 ": "\u2580",
              " \u2588": "\u2584",
              "  ": " "
            };
            var blocksLastLineNoMargin = {
              "\u2588\u2588": "\u2580",
              "\u2588 ": "\u2580",
              " \u2588": " ",
              "  ": " "
            };
            var ascii = "";
            for (y = 0; y < size; y += 2) {
              r1 = Math.floor((y - min) / cellSize);
              r2 = Math.floor((y + 1 - min) / cellSize);
              for (x2 = 0; x2 < size; x2 += 1) {
                p = "\u2588";
                if (min <= x2 && x2 < max && min <= y && y < max && _this.isDark(r1, Math.floor((x2 - min) / cellSize))) {
                  p = " ";
                }
                if (min <= x2 && x2 < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x2 - min) / cellSize))) {
                  p += " ";
                } else {
                  p += "\u2588";
                }
                ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
              }
              ascii += "\n";
            }
            if (size % 2 && margin > 0) {
              return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
            }
            return ascii.substring(0, ascii.length - 1);
          };
          _this.createASCII = function(cellSize, margin) {
            cellSize = cellSize || 1;
            if (cellSize < 2) {
              return _createHalfASCII(margin);
            }
            cellSize -= 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size - margin;
            var y, x2, r, p;
            var white = Array(cellSize + 1).join("\u2588\u2588");
            var black = Array(cellSize + 1).join("  ");
            var ascii = "";
            var line = "";
            for (y = 0; y < size; y += 1) {
              r = Math.floor((y - min) / cellSize);
              line = "";
              for (x2 = 0; x2 < size; x2 += 1) {
                p = 1;
                if (min <= x2 && x2 < max && min <= y && y < max && _this.isDark(r, Math.floor((x2 - min) / cellSize))) {
                  p = 0;
                }
                line += p ? white : black;
              }
              for (r = 0; r < cellSize; r += 1) {
                ascii += line + "\n";
              }
            }
            return ascii.substring(0, ascii.length - 1);
          };
          _this.renderTo2dContext = function(context, cellSize) {
            cellSize = cellSize || 2;
            var length = _this.getModuleCount();
            for (var row = 0; row < length; row++) {
              for (var col = 0; col < length; col++) {
                context.fillStyle = _this.isDark(row, col) ? "black" : "white";
                context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
              }
            }
          };
          return _this;
        };
        qrcode3.stringToBytesFuncs = {
          "default": function(s) {
            var bytes = [];
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charCodeAt(i);
              bytes.push(c & 255);
            }
            return bytes;
          }
        };
        qrcode3.stringToBytes = qrcode3.stringToBytesFuncs["default"];
        qrcode3.createStringToBytes = function(unicodeData, numChars) {
          var unicodeMap = function() {
            var bin = base64DecodeInputStream(unicodeData);
            var read = function() {
              var b = bin.read();
              if (b == -1) throw "eof";
              return b;
            };
            var count = 0;
            var unicodeMap2 = {};
            while (true) {
              var b0 = bin.read();
              if (b0 == -1) break;
              var b1 = read();
              var b2 = read();
              var b3 = read();
              var k = String.fromCharCode(b0 << 8 | b1);
              var v = b2 << 8 | b3;
              unicodeMap2[k] = v;
              count += 1;
            }
            if (count != numChars) {
              throw count + " != " + numChars;
            }
            return unicodeMap2;
          }();
          var unknownChar = "?".charCodeAt(0);
          return function(s) {
            var bytes = [];
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charCodeAt(i);
              if (c < 128) {
                bytes.push(c);
              } else {
                var b = unicodeMap[s.charAt(i)];
                if (typeof b == "number") {
                  if ((b & 255) == b) {
                    bytes.push(b);
                  } else {
                    bytes.push(b >>> 8);
                    bytes.push(b & 255);
                  }
                } else {
                  bytes.push(unknownChar);
                }
              }
            }
            return bytes;
          };
        };
        var QRMode = {
          MODE_NUMBER: 1 << 0,
          MODE_ALPHA_NUM: 1 << 1,
          MODE_8BIT_BYTE: 1 << 2,
          MODE_KANJI: 1 << 3
        };
        var QRErrorCorrectionLevel = {
          L: 1,
          M: 0,
          Q: 3,
          H: 2
        };
        var QRMaskPattern = {
          PATTERN000: 0,
          PATTERN001: 1,
          PATTERN010: 2,
          PATTERN011: 3,
          PATTERN100: 4,
          PATTERN101: 5,
          PATTERN110: 6,
          PATTERN111: 7
        };
        var QRUtil = function() {
          var PATTERN_POSITION_TABLE = [
            [],
            [6, 18],
            [6, 22],
            [6, 26],
            [6, 30],
            [6, 34],
            [6, 22, 38],
            [6, 24, 42],
            [6, 26, 46],
            [6, 28, 50],
            [6, 30, 54],
            [6, 32, 58],
            [6, 34, 62],
            [6, 26, 46, 66],
            [6, 26, 48, 70],
            [6, 26, 50, 74],
            [6, 30, 54, 78],
            [6, 30, 56, 82],
            [6, 30, 58, 86],
            [6, 34, 62, 90],
            [6, 28, 50, 72, 94],
            [6, 26, 50, 74, 98],
            [6, 30, 54, 78, 102],
            [6, 28, 54, 80, 106],
            [6, 32, 58, 84, 110],
            [6, 30, 58, 86, 114],
            [6, 34, 62, 90, 118],
            [6, 26, 50, 74, 98, 122],
            [6, 30, 54, 78, 102, 126],
            [6, 26, 52, 78, 104, 130],
            [6, 30, 56, 82, 108, 134],
            [6, 34, 60, 86, 112, 138],
            [6, 30, 58, 86, 114, 142],
            [6, 34, 62, 90, 118, 146],
            [6, 30, 54, 78, 102, 126, 150],
            [6, 24, 50, 76, 102, 128, 154],
            [6, 28, 54, 80, 106, 132, 158],
            [6, 32, 58, 84, 110, 136, 162],
            [6, 26, 54, 82, 110, 138, 166],
            [6, 30, 58, 86, 114, 142, 170]
          ];
          var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
          var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
          var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
          var _this = {};
          var getBCHDigit = function(data) {
            var digit = 0;
            while (data != 0) {
              digit += 1;
              data >>>= 1;
            }
            return digit;
          };
          _this.getBCHTypeInfo = function(data) {
            var d = data << 10;
            while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
              d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
            }
            return (data << 10 | d) ^ G15_MASK;
          };
          _this.getBCHTypeNumber = function(data) {
            var d = data << 12;
            while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
              d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
            }
            return data << 12 | d;
          };
          _this.getPatternPosition = function(typeNumber) {
            return PATTERN_POSITION_TABLE[typeNumber - 1];
          };
          _this.getMaskFunction = function(maskPattern) {
            switch (maskPattern) {
              case QRMaskPattern.PATTERN000:
                return function(i, j) {
                  return (i + j) % 2 == 0;
                };
              case QRMaskPattern.PATTERN001:
                return function(i, j) {
                  return i % 2 == 0;
                };
              case QRMaskPattern.PATTERN010:
                return function(i, j) {
                  return j % 3 == 0;
                };
              case QRMaskPattern.PATTERN011:
                return function(i, j) {
                  return (i + j) % 3 == 0;
                };
              case QRMaskPattern.PATTERN100:
                return function(i, j) {
                  return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
                };
              case QRMaskPattern.PATTERN101:
                return function(i, j) {
                  return i * j % 2 + i * j % 3 == 0;
                };
              case QRMaskPattern.PATTERN110:
                return function(i, j) {
                  return (i * j % 2 + i * j % 3) % 2 == 0;
                };
              case QRMaskPattern.PATTERN111:
                return function(i, j) {
                  return (i * j % 3 + (i + j) % 2) % 2 == 0;
                };
              default:
                throw "bad maskPattern:" + maskPattern;
            }
          };
          _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
            var a = qrPolynomial([1], 0);
            for (var i = 0; i < errorCorrectLength; i += 1) {
              a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
            }
            return a;
          };
          _this.getLengthInBits = function(mode, type) {
            if (1 <= type && type < 10) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 10;
                case QRMode.MODE_ALPHA_NUM:
                  return 9;
                case QRMode.MODE_8BIT_BYTE:
                  return 8;
                case QRMode.MODE_KANJI:
                  return 8;
                default:
                  throw "mode:" + mode;
              }
            } else if (type < 27) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 12;
                case QRMode.MODE_ALPHA_NUM:
                  return 11;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 10;
                default:
                  throw "mode:" + mode;
              }
            } else if (type < 41) {
              switch (mode) {
                case QRMode.MODE_NUMBER:
                  return 14;
                case QRMode.MODE_ALPHA_NUM:
                  return 13;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 12;
                default:
                  throw "mode:" + mode;
              }
            } else {
              throw "type:" + type;
            }
          };
          _this.getLostPoint = function(qrcode4) {
            var moduleCount = qrcode4.getModuleCount();
            var lostPoint = 0;
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount; col += 1) {
                var sameCount = 0;
                var dark = qrcode4.isDark(row, col);
                for (var r = -1; r <= 1; r += 1) {
                  if (row + r < 0 || moduleCount <= row + r) {
                    continue;
                  }
                  for (var c = -1; c <= 1; c += 1) {
                    if (col + c < 0 || moduleCount <= col + c) {
                      continue;
                    }
                    if (r == 0 && c == 0) {
                      continue;
                    }
                    if (dark == qrcode4.isDark(row + r, col + c)) {
                      sameCount += 1;
                    }
                  }
                }
                if (sameCount > 5) {
                  lostPoint += 3 + sameCount - 5;
                }
              }
            }
            ;
            for (var row = 0; row < moduleCount - 1; row += 1) {
              for (var col = 0; col < moduleCount - 1; col += 1) {
                var count = 0;
                if (qrcode4.isDark(row, col)) count += 1;
                if (qrcode4.isDark(row + 1, col)) count += 1;
                if (qrcode4.isDark(row, col + 1)) count += 1;
                if (qrcode4.isDark(row + 1, col + 1)) count += 1;
                if (count == 0 || count == 4) {
                  lostPoint += 3;
                }
              }
            }
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount - 6; col += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row, col + 1) && qrcode4.isDark(row, col + 2) && qrcode4.isDark(row, col + 3) && qrcode4.isDark(row, col + 4) && !qrcode4.isDark(row, col + 5) && qrcode4.isDark(row, col + 6)) {
                  lostPoint += 40;
                }
              }
            }
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount - 6; row += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row + 1, col) && qrcode4.isDark(row + 2, col) && qrcode4.isDark(row + 3, col) && qrcode4.isDark(row + 4, col) && !qrcode4.isDark(row + 5, col) && qrcode4.isDark(row + 6, col)) {
                  lostPoint += 40;
                }
              }
            }
            var darkCount = 0;
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount; row += 1) {
                if (qrcode4.isDark(row, col)) {
                  darkCount += 1;
                }
              }
            }
            var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
            lostPoint += ratio * 10;
            return lostPoint;
          };
          return _this;
        }();
        var QRMath = function() {
          var EXP_TABLE = new Array(256);
          var LOG_TABLE = new Array(256);
          for (var i = 0; i < 8; i += 1) {
            EXP_TABLE[i] = 1 << i;
          }
          for (var i = 8; i < 256; i += 1) {
            EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
          }
          for (var i = 0; i < 255; i += 1) {
            LOG_TABLE[EXP_TABLE[i]] = i;
          }
          var _this = {};
          _this.glog = function(n) {
            if (n < 1) {
              throw "glog(" + n + ")";
            }
            return LOG_TABLE[n];
          };
          _this.gexp = function(n) {
            while (n < 0) {
              n += 255;
            }
            while (n >= 256) {
              n -= 255;
            }
            return EXP_TABLE[n];
          };
          return _this;
        }();
        function qrPolynomial(num, shift) {
          if (typeof num.length == "undefined") {
            throw num.length + "/" + shift;
          }
          var _num = function() {
            var offset = 0;
            while (offset < num.length && num[offset] == 0) {
              offset += 1;
            }
            var _num2 = new Array(num.length - offset + shift);
            for (var i = 0; i < num.length - offset; i += 1) {
              _num2[i] = num[i + offset];
            }
            return _num2;
          }();
          var _this = {};
          _this.getAt = function(index) {
            return _num[index];
          };
          _this.getLength = function() {
            return _num.length;
          };
          _this.multiply = function(e) {
            var num2 = new Array(_this.getLength() + e.getLength() - 1);
            for (var i = 0; i < _this.getLength(); i += 1) {
              for (var j = 0; j < e.getLength(); j += 1) {
                num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
              }
            }
            return qrPolynomial(num2, 0);
          };
          _this.mod = function(e) {
            if (_this.getLength() - e.getLength() < 0) {
              return _this;
            }
            var ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
            var num2 = new Array(_this.getLength());
            for (var i = 0; i < _this.getLength(); i += 1) {
              num2[i] = _this.getAt(i);
            }
            for (var i = 0; i < e.getLength(); i += 1) {
              num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
            }
            return qrPolynomial(num2, 0).mod(e);
          };
          return _this;
        }
        ;
        var QRRSBlock = function() {
          var RS_BLOCK_TABLE = [
            // L
            // M
            // Q
            // H
            // 1
            [1, 26, 19],
            [1, 26, 16],
            [1, 26, 13],
            [1, 26, 9],
            // 2
            [1, 44, 34],
            [1, 44, 28],
            [1, 44, 22],
            [1, 44, 16],
            // 3
            [1, 70, 55],
            [1, 70, 44],
            [2, 35, 17],
            [2, 35, 13],
            // 4
            [1, 100, 80],
            [2, 50, 32],
            [2, 50, 24],
            [4, 25, 9],
            // 5
            [1, 134, 108],
            [2, 67, 43],
            [2, 33, 15, 2, 34, 16],
            [2, 33, 11, 2, 34, 12],
            // 6
            [2, 86, 68],
            [4, 43, 27],
            [4, 43, 19],
            [4, 43, 15],
            // 7
            [2, 98, 78],
            [4, 49, 31],
            [2, 32, 14, 4, 33, 15],
            [4, 39, 13, 1, 40, 14],
            // 8
            [2, 121, 97],
            [2, 60, 38, 2, 61, 39],
            [4, 40, 18, 2, 41, 19],
            [4, 40, 14, 2, 41, 15],
            // 9
            [2, 146, 116],
            [3, 58, 36, 2, 59, 37],
            [4, 36, 16, 4, 37, 17],
            [4, 36, 12, 4, 37, 13],
            // 10
            [2, 86, 68, 2, 87, 69],
            [4, 69, 43, 1, 70, 44],
            [6, 43, 19, 2, 44, 20],
            [6, 43, 15, 2, 44, 16],
            // 11
            [4, 101, 81],
            [1, 80, 50, 4, 81, 51],
            [4, 50, 22, 4, 51, 23],
            [3, 36, 12, 8, 37, 13],
            // 12
            [2, 116, 92, 2, 117, 93],
            [6, 58, 36, 2, 59, 37],
            [4, 46, 20, 6, 47, 21],
            [7, 42, 14, 4, 43, 15],
            // 13
            [4, 133, 107],
            [8, 59, 37, 1, 60, 38],
            [8, 44, 20, 4, 45, 21],
            [12, 33, 11, 4, 34, 12],
            // 14
            [3, 145, 115, 1, 146, 116],
            [4, 64, 40, 5, 65, 41],
            [11, 36, 16, 5, 37, 17],
            [11, 36, 12, 5, 37, 13],
            // 15
            [5, 109, 87, 1, 110, 88],
            [5, 65, 41, 5, 66, 42],
            [5, 54, 24, 7, 55, 25],
            [11, 36, 12, 7, 37, 13],
            // 16
            [5, 122, 98, 1, 123, 99],
            [7, 73, 45, 3, 74, 46],
            [15, 43, 19, 2, 44, 20],
            [3, 45, 15, 13, 46, 16],
            // 17
            [1, 135, 107, 5, 136, 108],
            [10, 74, 46, 1, 75, 47],
            [1, 50, 22, 15, 51, 23],
            [2, 42, 14, 17, 43, 15],
            // 18
            [5, 150, 120, 1, 151, 121],
            [9, 69, 43, 4, 70, 44],
            [17, 50, 22, 1, 51, 23],
            [2, 42, 14, 19, 43, 15],
            // 19
            [3, 141, 113, 4, 142, 114],
            [3, 70, 44, 11, 71, 45],
            [17, 47, 21, 4, 48, 22],
            [9, 39, 13, 16, 40, 14],
            // 20
            [3, 135, 107, 5, 136, 108],
            [3, 67, 41, 13, 68, 42],
            [15, 54, 24, 5, 55, 25],
            [15, 43, 15, 10, 44, 16],
            // 21
            [4, 144, 116, 4, 145, 117],
            [17, 68, 42],
            [17, 50, 22, 6, 51, 23],
            [19, 46, 16, 6, 47, 17],
            // 22
            [2, 139, 111, 7, 140, 112],
            [17, 74, 46],
            [7, 54, 24, 16, 55, 25],
            [34, 37, 13],
            // 23
            [4, 151, 121, 5, 152, 122],
            [4, 75, 47, 14, 76, 48],
            [11, 54, 24, 14, 55, 25],
            [16, 45, 15, 14, 46, 16],
            // 24
            [6, 147, 117, 4, 148, 118],
            [6, 73, 45, 14, 74, 46],
            [11, 54, 24, 16, 55, 25],
            [30, 46, 16, 2, 47, 17],
            // 25
            [8, 132, 106, 4, 133, 107],
            [8, 75, 47, 13, 76, 48],
            [7, 54, 24, 22, 55, 25],
            [22, 45, 15, 13, 46, 16],
            // 26
            [10, 142, 114, 2, 143, 115],
            [19, 74, 46, 4, 75, 47],
            [28, 50, 22, 6, 51, 23],
            [33, 46, 16, 4, 47, 17],
            // 27
            [8, 152, 122, 4, 153, 123],
            [22, 73, 45, 3, 74, 46],
            [8, 53, 23, 26, 54, 24],
            [12, 45, 15, 28, 46, 16],
            // 28
            [3, 147, 117, 10, 148, 118],
            [3, 73, 45, 23, 74, 46],
            [4, 54, 24, 31, 55, 25],
            [11, 45, 15, 31, 46, 16],
            // 29
            [7, 146, 116, 7, 147, 117],
            [21, 73, 45, 7, 74, 46],
            [1, 53, 23, 37, 54, 24],
            [19, 45, 15, 26, 46, 16],
            // 30
            [5, 145, 115, 10, 146, 116],
            [19, 75, 47, 10, 76, 48],
            [15, 54, 24, 25, 55, 25],
            [23, 45, 15, 25, 46, 16],
            // 31
            [13, 145, 115, 3, 146, 116],
            [2, 74, 46, 29, 75, 47],
            [42, 54, 24, 1, 55, 25],
            [23, 45, 15, 28, 46, 16],
            // 32
            [17, 145, 115],
            [10, 74, 46, 23, 75, 47],
            [10, 54, 24, 35, 55, 25],
            [19, 45, 15, 35, 46, 16],
            // 33
            [17, 145, 115, 1, 146, 116],
            [14, 74, 46, 21, 75, 47],
            [29, 54, 24, 19, 55, 25],
            [11, 45, 15, 46, 46, 16],
            // 34
            [13, 145, 115, 6, 146, 116],
            [14, 74, 46, 23, 75, 47],
            [44, 54, 24, 7, 55, 25],
            [59, 46, 16, 1, 47, 17],
            // 35
            [12, 151, 121, 7, 152, 122],
            [12, 75, 47, 26, 76, 48],
            [39, 54, 24, 14, 55, 25],
            [22, 45, 15, 41, 46, 16],
            // 36
            [6, 151, 121, 14, 152, 122],
            [6, 75, 47, 34, 76, 48],
            [46, 54, 24, 10, 55, 25],
            [2, 45, 15, 64, 46, 16],
            // 37
            [17, 152, 122, 4, 153, 123],
            [29, 74, 46, 14, 75, 47],
            [49, 54, 24, 10, 55, 25],
            [24, 45, 15, 46, 46, 16],
            // 38
            [4, 152, 122, 18, 153, 123],
            [13, 74, 46, 32, 75, 47],
            [48, 54, 24, 14, 55, 25],
            [42, 45, 15, 32, 46, 16],
            // 39
            [20, 147, 117, 4, 148, 118],
            [40, 75, 47, 7, 76, 48],
            [43, 54, 24, 22, 55, 25],
            [10, 45, 15, 67, 46, 16],
            // 40
            [19, 148, 118, 6, 149, 119],
            [18, 75, 47, 31, 76, 48],
            [34, 54, 24, 34, 55, 25],
            [20, 45, 15, 61, 46, 16]
          ];
          var qrRSBlock = function(totalCount, dataCount) {
            var _this2 = {};
            _this2.totalCount = totalCount;
            _this2.dataCount = dataCount;
            return _this2;
          };
          var _this = {};
          var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
            switch (errorCorrectionLevel) {
              case QRErrorCorrectionLevel.L:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
              case QRErrorCorrectionLevel.M:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
              case QRErrorCorrectionLevel.Q:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
              case QRErrorCorrectionLevel.H:
                return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
              default:
                return void 0;
            }
          };
          _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
            var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
            if (typeof rsBlock == "undefined") {
              throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
            }
            var length = rsBlock.length / 3;
            var list = [];
            for (var i = 0; i < length; i += 1) {
              var count = rsBlock[i * 3 + 0];
              var totalCount = rsBlock[i * 3 + 1];
              var dataCount = rsBlock[i * 3 + 2];
              for (var j = 0; j < count; j += 1) {
                list.push(qrRSBlock(totalCount, dataCount));
              }
            }
            return list;
          };
          return _this;
        }();
        var qrBitBuffer = function() {
          var _buffer = [];
          var _length = 0;
          var _this = {};
          _this.getBuffer = function() {
            return _buffer;
          };
          _this.getAt = function(index) {
            var bufIndex = Math.floor(index / 8);
            return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
          };
          _this.put = function(num, length) {
            for (var i = 0; i < length; i += 1) {
              _this.putBit((num >>> length - i - 1 & 1) == 1);
            }
          };
          _this.getLengthInBits = function() {
            return _length;
          };
          _this.putBit = function(bit) {
            var bufIndex = Math.floor(_length / 8);
            if (_buffer.length <= bufIndex) {
              _buffer.push(0);
            }
            if (bit) {
              _buffer[bufIndex] |= 128 >>> _length % 8;
            }
            _length += 1;
          };
          return _this;
        };
        var qrNumber = function(data) {
          var _mode = QRMode.MODE_NUMBER;
          var _data = data;
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _data.length;
          };
          _this.write = function(buffer) {
            var data2 = _data;
            var i = 0;
            while (i + 2 < data2.length) {
              buffer.put(strToNum(data2.substring(i, i + 3)), 10);
              i += 3;
            }
            if (i < data2.length) {
              if (data2.length - i == 1) {
                buffer.put(strToNum(data2.substring(i, i + 1)), 4);
              } else if (data2.length - i == 2) {
                buffer.put(strToNum(data2.substring(i, i + 2)), 7);
              }
            }
          };
          var strToNum = function(s) {
            var num = 0;
            for (var i = 0; i < s.length; i += 1) {
              num = num * 10 + chatToNum(s.charAt(i));
            }
            return num;
          };
          var chatToNum = function(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            }
            throw "illegal char :" + c;
          };
          return _this;
        };
        var qrAlphaNum = function(data) {
          var _mode = QRMode.MODE_ALPHA_NUM;
          var _data = data;
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _data.length;
          };
          _this.write = function(buffer) {
            var s = _data;
            var i = 0;
            while (i + 1 < s.length) {
              buffer.put(
                getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
                11
              );
              i += 2;
            }
            if (i < s.length) {
              buffer.put(getCode(s.charAt(i)), 6);
            }
          };
          var getCode = function(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            } else if ("A" <= c && c <= "Z") {
              return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
            } else {
              switch (c) {
                case " ":
                  return 36;
                case "$":
                  return 37;
                case "%":
                  return 38;
                case "*":
                  return 39;
                case "+":
                  return 40;
                case "-":
                  return 41;
                case ".":
                  return 42;
                case "/":
                  return 43;
                case ":":
                  return 44;
                default:
                  throw "illegal char :" + c;
              }
            }
          };
          return _this;
        };
        var qr8BitByte = function(data) {
          var _mode = QRMode.MODE_8BIT_BYTE;
          var _data = data;
          var _bytes = qrcode3.stringToBytes(data);
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return _bytes.length;
          };
          _this.write = function(buffer) {
            for (var i = 0; i < _bytes.length; i += 1) {
              buffer.put(_bytes[i], 8);
            }
          };
          return _this;
        };
        var qrKanji = function(data) {
          var _mode = QRMode.MODE_KANJI;
          var _data = data;
          var stringToBytes = qrcode3.stringToBytesFuncs["SJIS"];
          if (!stringToBytes) {
            throw "sjis not supported.";
          }
          !function(c, code) {
            var test = stringToBytes(c);
            if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
              throw "sjis not supported.";
            }
          }("\u53CB", 38726);
          var _bytes = stringToBytes(data);
          var _this = {};
          _this.getMode = function() {
            return _mode;
          };
          _this.getLength = function(buffer) {
            return ~~(_bytes.length / 2);
          };
          _this.write = function(buffer) {
            var data2 = _bytes;
            var i = 0;
            while (i + 1 < data2.length) {
              var c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
              if (33088 <= c && c <= 40956) {
                c -= 33088;
              } else if (57408 <= c && c <= 60351) {
                c -= 49472;
              } else {
                throw "illegal char at " + (i + 1) + "/" + c;
              }
              c = (c >>> 8 & 255) * 192 + (c & 255);
              buffer.put(c, 13);
              i += 2;
            }
            if (i < data2.length) {
              throw "illegal char at " + (i + 1);
            }
          };
          return _this;
        };
        var byteArrayOutputStream = function() {
          var _bytes = [];
          var _this = {};
          _this.writeByte = function(b) {
            _bytes.push(b & 255);
          };
          _this.writeShort = function(i) {
            _this.writeByte(i);
            _this.writeByte(i >>> 8);
          };
          _this.writeBytes = function(b, off, len) {
            off = off || 0;
            len = len || b.length;
            for (var i = 0; i < len; i += 1) {
              _this.writeByte(b[i + off]);
            }
          };
          _this.writeString = function(s) {
            for (var i = 0; i < s.length; i += 1) {
              _this.writeByte(s.charCodeAt(i));
            }
          };
          _this.toByteArray = function() {
            return _bytes;
          };
          _this.toString = function() {
            var s = "";
            s += "[";
            for (var i = 0; i < _bytes.length; i += 1) {
              if (i > 0) {
                s += ",";
              }
              s += _bytes[i];
            }
            s += "]";
            return s;
          };
          return _this;
        };
        var base64EncodeOutputStream = function() {
          var _buffer = 0;
          var _buflen = 0;
          var _length = 0;
          var _base64 = "";
          var _this = {};
          var writeEncoded = function(b) {
            _base64 += String.fromCharCode(encode(b & 63));
          };
          var encode = function(n) {
            if (n < 0) {
            } else if (n < 26) {
              return 65 + n;
            } else if (n < 52) {
              return 97 + (n - 26);
            } else if (n < 62) {
              return 48 + (n - 52);
            } else if (n == 62) {
              return 43;
            } else if (n == 63) {
              return 47;
            }
            throw "n:" + n;
          };
          _this.writeByte = function(n) {
            _buffer = _buffer << 8 | n & 255;
            _buflen += 8;
            _length += 1;
            while (_buflen >= 6) {
              writeEncoded(_buffer >>> _buflen - 6);
              _buflen -= 6;
            }
          };
          _this.flush = function() {
            if (_buflen > 0) {
              writeEncoded(_buffer << 6 - _buflen);
              _buffer = 0;
              _buflen = 0;
            }
            if (_length % 3 != 0) {
              var padlen = 3 - _length % 3;
              for (var i = 0; i < padlen; i += 1) {
                _base64 += "=";
              }
            }
          };
          _this.toString = function() {
            return _base64;
          };
          return _this;
        };
        var base64DecodeInputStream = function(str) {
          var _str = str;
          var _pos = 0;
          var _buffer = 0;
          var _buflen = 0;
          var _this = {};
          _this.read = function() {
            while (_buflen < 8) {
              if (_pos >= _str.length) {
                if (_buflen == 0) {
                  return -1;
                }
                throw "unexpected end of file./" + _buflen;
              }
              var c = _str.charAt(_pos);
              _pos += 1;
              if (c == "=") {
                _buflen = 0;
                return -1;
              } else if (c.match(/^\s$/)) {
                continue;
              }
              _buffer = _buffer << 6 | decode(c.charCodeAt(0));
              _buflen += 6;
            }
            var n = _buffer >>> _buflen - 8 & 255;
            _buflen -= 8;
            return n;
          };
          var decode = function(c) {
            if (65 <= c && c <= 90) {
              return c - 65;
            } else if (97 <= c && c <= 122) {
              return c - 97 + 26;
            } else if (48 <= c && c <= 57) {
              return c - 48 + 52;
            } else if (c == 43) {
              return 62;
            } else if (c == 47) {
              return 63;
            } else {
              throw "c:" + c;
            }
          };
          return _this;
        };
        var gifImage = function(width, height) {
          var _width = width;
          var _height = height;
          var _data = new Array(width * height);
          var _this = {};
          _this.setPixel = function(x2, y, pixel) {
            _data[y * _width + x2] = pixel;
          };
          _this.write = function(out) {
            out.writeString("GIF87a");
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(128);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(255);
            out.writeByte(255);
            out.writeByte(255);
            out.writeString(",");
            out.writeShort(0);
            out.writeShort(0);
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(0);
            var lzwMinCodeSize = 2;
            var raster = getLZWRaster(lzwMinCodeSize);
            out.writeByte(lzwMinCodeSize);
            var offset = 0;
            while (raster.length - offset > 255) {
              out.writeByte(255);
              out.writeBytes(raster, offset, 255);
              offset += 255;
            }
            out.writeByte(raster.length - offset);
            out.writeBytes(raster, offset, raster.length - offset);
            out.writeByte(0);
            out.writeString(";");
          };
          var bitOutputStream = function(out) {
            var _out = out;
            var _bitLength = 0;
            var _bitBuffer = 0;
            var _this2 = {};
            _this2.write = function(data, length) {
              if (data >>> length != 0) {
                throw "length over";
              }
              while (_bitLength + length >= 8) {
                _out.writeByte(255 & (data << _bitLength | _bitBuffer));
                length -= 8 - _bitLength;
                data >>>= 8 - _bitLength;
                _bitBuffer = 0;
                _bitLength = 0;
              }
              _bitBuffer = data << _bitLength | _bitBuffer;
              _bitLength = _bitLength + length;
            };
            _this2.flush = function() {
              if (_bitLength > 0) {
                _out.writeByte(_bitBuffer);
              }
            };
            return _this2;
          };
          var getLZWRaster = function(lzwMinCodeSize) {
            var clearCode = 1 << lzwMinCodeSize;
            var endCode = (1 << lzwMinCodeSize) + 1;
            var bitLength = lzwMinCodeSize + 1;
            var table = lzwTable();
            for (var i = 0; i < clearCode; i += 1) {
              table.add(String.fromCharCode(i));
            }
            table.add(String.fromCharCode(clearCode));
            table.add(String.fromCharCode(endCode));
            var byteOut = byteArrayOutputStream();
            var bitOut = bitOutputStream(byteOut);
            bitOut.write(clearCode, bitLength);
            var dataIndex = 0;
            var s = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;
            while (dataIndex < _data.length) {
              var c = String.fromCharCode(_data[dataIndex]);
              dataIndex += 1;
              if (table.contains(s + c)) {
                s = s + c;
              } else {
                bitOut.write(table.indexOf(s), bitLength);
                if (table.size() < 4095) {
                  if (table.size() == 1 << bitLength) {
                    bitLength += 1;
                  }
                  table.add(s + c);
                }
                s = c;
              }
            }
            bitOut.write(table.indexOf(s), bitLength);
            bitOut.write(endCode, bitLength);
            bitOut.flush();
            return byteOut.toByteArray();
          };
          var lzwTable = function() {
            var _map = {};
            var _size = 0;
            var _this2 = {};
            _this2.add = function(key2) {
              if (_this2.contains(key2)) {
                throw "dup key:" + key2;
              }
              _map[key2] = _size;
              _size += 1;
            };
            _this2.size = function() {
              return _size;
            };
            _this2.indexOf = function(key2) {
              return _map[key2];
            };
            _this2.contains = function(key2) {
              return typeof _map[key2] != "undefined";
            };
            return _this2;
          };
          return _this;
        };
        var createDataURL = function(width, height, getPixel) {
          var gif = gifImage(width, height);
          for (var y = 0; y < height; y += 1) {
            for (var x2 = 0; x2 < width; x2 += 1) {
              gif.setPixel(x2, y, getPixel(x2, y));
            }
          }
          var b = byteArrayOutputStream();
          gif.write(b);
          var base64 = base64EncodeOutputStream();
          var bytes = b.toByteArray();
          for (var i = 0; i < bytes.length; i += 1) {
            base64.writeByte(bytes[i]);
          }
          base64.flush();
          return "data:image/gif;base64," + base64;
        };
        return qrcode3;
      }();
      !function() {
        qrcode2.stringToBytesFuncs["UTF-8"] = function(s) {
          function toUTF8Array(str) {
            var utf8 = [];
            for (var i = 0; i < str.length; i++) {
              var charcode = str.charCodeAt(i);
              if (charcode < 128) utf8.push(charcode);
              else if (charcode < 2048) {
                utf8.push(
                  192 | charcode >> 6,
                  128 | charcode & 63
                );
              } else if (charcode < 55296 || charcode >= 57344) {
                utf8.push(
                  224 | charcode >> 12,
                  128 | charcode >> 6 & 63,
                  128 | charcode & 63
                );
              } else {
                i++;
                charcode = 65536 + ((charcode & 1023) << 10 | str.charCodeAt(i) & 1023);
                utf8.push(
                  240 | charcode >> 18,
                  128 | charcode >> 12 & 63,
                  128 | charcode >> 6 & 63,
                  128 | charcode & 63
                );
              }
            }
            return utf8;
          }
          return toUTF8Array(s);
        };
      }();
      (function(factory) {
        if (typeof define === "function" && define.amd) {
          define([], factory);
        } else if (typeof exports === "object") {
          module.exports = factory();
        }
      })(function() {
        return qrcode2;
      });
    }
  });

  // src/production/registry.js
  var registry_exports = {};
  __export(registry_exports, {
    BY_ID: () => BY_ID,
    CATEGORY_HINTS: () => CATEGORY_HINTS,
    DEPARTMENTS: () => DEPARTMENTS,
    DEPENDENCY_STATES: () => DEPENDENCY_STATES,
    ORIGINS: () => ORIGINS,
    PLAN_STEP_RULES: () => PLAN_STEP_RULES,
    PROVIDERS: () => PROVIDERS,
    SUPPLY_SOURCES: () => SUPPLY_SOURCES,
    SUPPORT_ROLES: () => SUPPORT_ROLES,
    childrenOf: () => childrenOf,
    deptForTool: () => deptForTool,
    getDept: () => getDept,
    normalizeSelection: () => normalizeSelection,
    suggestDept: () => suggestDept,
    topLevel: () => topLevel,
    workDepartments: () => workDepartments
  });
  var SUPPORT_ROLES = [
    { id: "primary", name: "Primary Equipment" },
    { id: "support", name: "Cable & Support Gear" },
    { id: "accessory", name: "Accessories" },
    { id: "spare", name: "Spare Equipment" },
    { id: "case", name: "Cases" }
  ];
  var SUPPLY_SOURCES = [
    { id: "company", name: "Company Inventory", pulls: true },
    { id: "subrental", name: "Subrental", pulls: false },
    { id: "client", name: "Client Supplied", pulls: false },
    { id: "venue", name: "Venue Supplied", pulls: false },
    { id: "vendor", name: "Third-Party Vendor", pulls: false },
    { id: "tbd", name: "To Be Determined", pulls: false }
  ];
  var ORIGINS = {
    calculated: "Calculated",
    package: "Equipment package",
    manual: "Manual",
    template: "Template",
    migrated: "Migrated from legacy show",
    quote: "RentalWorks quote"
  };
  var DEPENDENCY_STATES = [
    { id: "outstanding", name: "Outstanding" },
    { id: "internal", name: "Internally fulfilled" },
    { id: "external", name: "Externally fulfilled" },
    { id: "na", name: "Not applicable" }
  ];
  var PROVIDERS = ["Another vendor", "Venue", "Client", "Another department", "Other"];
  var PLAN_STEP_RULES = {
    home: { always: true },
    led: { depts: ["screens"] },
    racks: { depts: ["engineering", "servers", "switching"], orRacks: true },
    "gear/profiles": { depts: ["cameras", "switching", "engineering"] },
    venue: { ops: true },
    truck: { ops: true },
    binder: { always: true }
  };
  var D = (x2) => ({
    parent: null,
    children: [],
    dependencies: [],
    legacyTools: [],
    links: [],
    reportSections: [],
    supportCategories: ["Cables", "Power", "Hardware", "Consumables", "Tools"],
    ...x2
  });
  var DEPARTMENTS = [
    D({
      id: "screens",
      name: "Screens",
      short: "Screens",
      color: "#FF8A3D",
      icon: "led",
      systemNoun: "screen",
      systemTypes: [
        { id: "led-wall", name: "LED wall" },
        { id: "led-floor", name: "LED floor" },
        { id: "led-structure", name: "LED structure" },
        { id: "shared", name: "Shared screen equipment" }
      ],
      equipmentCategories: ["LED tiles", "LED processing", "Data distribution", "Power distribution", "Frames & hardware", "Fibre", "Cases"],
      legacyTools: ["led"],
      links: [
        { label: "Design", tool: "led", view: "wall" },
        { label: "Processing", tool: "racks", view: "led-processing" },
        { label: "Data mapping", tool: "led", view: "data-plan" },
        { label: "Power", tool: "led", view: "power-plan" },
        { label: "Cable & support gear", tool: "led", view: "cable-support-gear" }
      ],
      dependencies: [
        { id: "rigging", label: "Rigging or ground support for flown/ground-supported screens", satisfiedBy: "rigging", when: "hasSystems" }
      ],
      reportSections: ["Screens", "LED processing", "LED power", "LED data"],
      systemFields: ["screenType", "tileModel", "dimensions", "cabinets", "resolution", "processor", "outputMapping", "dataDistribution", "redundancy", "powerDistribution"]
    }),
    D({
      id: "rigging",
      name: "Rigging",
      short: "Rigging",
      color: "#C9A227",
      icon: "truck",
      systemNoun: "rigging system",
      systemTypes: [
        { id: "flown", name: "Flown rig (truss + motors)" },
        { id: "ground-support", name: "Ground support" },
        { id: "package", name: "Standalone rigging package" }
      ],
      equipmentCategories: ["Truss", "Motors", "Motor controllers", "Motor cables", "Ground support", "Rigging hardware", "Slings", "Shackles", "Accessories"],
      reportSections: ["Rigging"],
      notice: "Equipment planning only. GENLOCK does not calculate structural loads or approve rigging. Load calculations, certification and sign-off come from a qualified rigger or engineer and are recorded here as an approval reference."
    }),
    D({
      id: "ppu",
      name: "PPU",
      short: "PPU",
      color: "#4C8DFF",
      icon: "ppu",
      container: true,
      children: ["cameras", "switching", "engineering"],
      systemTypes: [],
      equipmentCategories: []
    }),
    D({
      id: "cameras",
      name: "Cameras",
      short: "Cameras",
      parent: "ppu",
      color: "#4C8DFF",
      icon: "ppu",
      systemNoun: "camera chain",
      systemTypes: [
        { id: "hard", name: "Hard camera" },
        { id: "handheld", name: "Handheld camera" },
        { id: "robotic", name: "Robotic camera" },
        { id: "pov", name: "POV camera" },
        { id: "specialty", name: "Specialty camera" }
      ],
      equipmentCategories: ["Camera bodies", "Lenses", "Tripods", "Pedestals", "Robotic heads", "CCUs", "Remote panels", "Viewfinders", "Camera returns", "Zoom demands", "Focus demands", "Camera fiber", "Camera cabling", "Accessories"],
      chainParts: ["Camera body", "Lens", "Support (tripod/pedestal/robotic head)", "CCU", "RCP", "Viewfinder", "Zoom demand", "Focus demand", "Camera fiber"],
      links: [
        { label: "Camera plot", tool: "ppu", view: "production-patch" },
        { label: "PPU kits", tool: "ppu", view: "show-kit" }
      ],
      reportSections: ["Cameras"]
    }),
    D({
      id: "switching",
      name: "Switching",
      short: "Switching",
      parent: "ppu",
      color: "#38BDF8",
      icon: "signal",
      systemNoun: "switching system",
      systemTypes: [
        { id: "switcher", name: "Production switcher" },
        { id: "multiviewer", name: "Multiviewer & monitoring" }
      ],
      equipmentCategories: ["Switcher frames", "Control surfaces", "Multiviewers", "Monitors", "Converters", "Control network", "Cabling"],
      links: [{ label: "Switcher panels", tool: "racks", view: "switcher-panels" }],
      reportSections: ["Switching"]
    }),
    D({
      id: "engineering",
      name: "Engineering",
      short: "Engineering",
      parent: "ppu",
      color: "#A47BFF",
      icon: "racks",
      systemNoun: "engineering system",
      systemTypes: [
        { id: "eng-rack", name: "Engineering rack" },
        { id: "director-rack", name: "Director rack" },
        { id: "workstation", name: "Technical workstation" },
        { id: "routing", name: "Routing & distribution" },
        { id: "fiber", name: "Fiber transport" }
      ],
      equipmentCategories: ["Video routers", "Distribution amplifiers", "Reference & sync", "Monitoring", "Conversion", "Patch panels", "Network", "Fiber transport", "Test equipment"],
      links: [
        { label: "Rack builder", tool: "racks", view: "builder" },
        { label: "Patch panels", tool: "racks", view: "patch-panels" },
        { label: "PPU plan", tool: "racks", view: "ppu-plan" }
      ],
      reportSections: ["Engineering", "Racks"]
    }),
    D({
      id: "servers",
      name: "Servers",
      short: "Servers",
      color: "#F472B6",
      icon: "servers",
      systemNoun: "server system",
      systemTypes: [
        { id: "media-server", name: "Media server system" },
        { id: "playback", name: "Playback system" }
      ],
      equipmentCategories: ["Media servers", "Playback", "Server hardware", "Network switches", "KVM", "Control workstations", "Monitors", "Output adapters", "Converters", "Fiber transport", "UPS", "Racks", "Cabling"],
      links: [
        { label: "Server package", tool: "servers", view: "package" },
        { label: "Server looms", tool: "servers", view: "looms" },
        { label: "Commissioning", tool: "servers", view: "commissioning" }
      ],
      reportSections: ["Servers"]
    }),
    D({
      id: "additional",
      name: "Additional Equipment",
      short: "Additional",
      color: "#D4B483",
      icon: "gear",
      systemNoun: "equipment group",
      systemTypes: [{ id: "group", name: "Equipment group" }],
      equipmentCategories: ["General", "Power", "Network", "Comms", "Recording", "Expendables"],
      reportSections: ["Additional equipment"]
    })
  ];
  var BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));
  function getDept(id) {
    return BY_ID[id] ?? null;
  }
  function workDepartments() {
    return DEPARTMENTS.filter((d) => !d.container);
  }
  function topLevel() {
    return DEPARTMENTS.filter((d) => !d.parent);
  }
  function childrenOf(id) {
    return (BY_ID[id]?.children ?? []).map((c) => BY_ID[c]);
  }
  function normalizeSelection(ids) {
    const out = /* @__PURE__ */ new Set();
    for (const id of ids ?? []) {
      const d = BY_ID[id];
      if (!d) continue;
      if (d.container) continue;
      out.add(id);
      if (d.parent) out.add(d.parent);
    }
    return [...out];
  }
  function deptForTool(tool, view) {
    if (tool === "led") return ["screens"];
    if (tool === "ppu") {
      if (view === "server-kit") return ["servers"];
      return ["cameras", "switching", "engineering"];
    }
    if (tool === "servers") return ["servers"];
    return null;
  }
  var CATEGORY_HINTS = [
    { dept: "screens", test: /\b(led|tile|xd\b|tessera|brompton|novastar|sx40|s8|mx40|roe|carbon|vanish|black ?pearl|led processing)\b/i },
    { dept: "cameras", test: /\b(camera|ccu|hxc|lens|tripod|pedestal|viewfinder|rcp|smpte|robotic|ptz)\b/i },
    { dept: "switching", test: /\b(switcher|atem|carbonite|kahuna|karrera|acuity|multiview|mv\b|control surface)\b/i },
    { dept: "servers", test: /\b(media server|disguise|d3|vx ?4|gx ?[23]|hippo|mbox|resolume|pixera|playback|kvm)\b/i },
    { dept: "engineering", test: /\b(router|videohub|da\b|distribution amp|sync|genlock|reference|tri-?level|patch panel|converter|fiber|fibre|frame sync|hyperdeck|recorder|scope|waveform)\b/i },
    { dept: "rigging", test: /\b(truss|motor|chain hoist|shackle|sling|spanset|ground support|pre-?rig|rigging|bumper|header|ladder)\b/i }
  ];
  function suggestDept(text) {
    for (const h2 of CATEGORY_HINTS) if (h2.test.test(text ?? "")) return h2.dept;
    return null;
  }

  // src/production/model.js
  var model_exports = {};
  __export(model_exports, {
    SCHEMA_VERSION: () => SCHEMA_VERSION,
    activeDepts: () => activeDepts,
    addDepartment: () => addDepartment,
    addSystem: () => addSystem,
    archiveDepartment: () => archiveDepartment,
    archivedDepts: () => archivedDepts,
    cap: () => cap,
    clone: () => clone,
    dependencyList: () => dependencyList,
    deptState: () => deptState,
    duplicateSystem: () => duplicateSystem,
    emptyProduction: () => emptyProduction,
    isActive: () => isActive,
    isEmptyScope: () => isEmptyScope,
    isPopulated: () => isPopulated,
    liveEquipment: () => liveEquipment,
    log: () => log,
    markReviewed: () => markReviewed,
    needsReview: () => needsReview,
    now: () => now,
    prod: () => prod,
    removalImpact: () => removalImpact,
    removeSystem: () => removeSystem,
    renameSystem: () => renameSystem,
    restoreDepartment: () => restoreDepartment,
    restoreSystem: () => restoreSystem,
    setDependency: () => setDependency,
    setScope: () => setScope,
    systemsOf: () => systemsOf,
    uid: () => uid,
    uniqueName: () => uniqueName,
    updateSystem: () => updateSystem
  });
  var SCHEMA_VERSION = 2;
  function uid() {
    const c = globalThis.crypto;
    if (c?.randomUUID) return c.randomUUID();
    return "p-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  var now = () => (/* @__PURE__ */ new Date()).toISOString();
  function clone(x2) {
    return x2 === void 0 ? void 0 : JSON.parse(JSON.stringify(x2));
  }
  function emptyProduction(origin = "blank") {
    return {
      schemaVersion: SCHEMA_VERSION,
      origin,
      // blank | scope | template | copy | migration | quote
      departments: {},
      systems: {},
      equipment: {},
      allocations: {},
      connections: {},
      dependencies: {},
      rackAssignments: {},
      caseAssignments: {},
      cableAssignments: {},
      packages: {},
      log: []
    };
  }
  function prod(file) {
    if (!file.production || typeof file.production !== "object") file.production = emptyProduction("blank");
    const p = file.production;
    const base = emptyProduction(p.origin ?? "blank");
    for (const k of Object.keys(base)) if (p[k] === void 0) p[k] = base[k];
    return p;
  }
  function log(file, action, detail) {
    const p = prod(file);
    p.log.push({ at: now(), action, detail });
    if (p.log.length > 200) p.log.splice(0, p.log.length - 200);
  }
  function deptState(file, id) {
    return file.production?.departments?.[id] ?? null;
  }
  function isActive(file, id) {
    const d = getDept(id);
    if (!d) return false;
    if (d.container) return d.children.some((c) => isActive(file, c));
    return deptState(file, id)?.status === "active";
  }
  function activeDepts(file) {
    return Object.keys(BY_ID).filter((id) => !BY_ID[id].container && isActive(file, id));
  }
  function archivedDepts(file) {
    return Object.keys(BY_ID).filter((id) => deptState(file, id)?.status === "archived");
  }
  function isEmptyScope(file) {
    return activeDepts(file).length === 0 && liveEquipment(file).length === 0;
  }
  function addDepartment(file, id) {
    const d = getDept(id);
    if (!d) throw new Error(`Unknown department ${id}`);
    if (d.container) {
      return [];
    }
    const p = prod(file);
    const cur = p.departments[id];
    if (cur?.status === "active") return [];
    if (cur?.status === "archived") {
      restoreDepartment(file, id);
      return [id];
    }
    p.departments[id] = { id, status: "active", addedAt: now(), settings: {} };
    log(file, "add-department", id);
    return [id];
  }
  function markReviewed(file, id) {
    const d = prod(file).departments[id];
    if (!d) throw new Error(`${getDept(id)?.name ?? id} is not in this show's production scope.`);
    d.reviewed = now();
    log(file, "review-department", id);
  }
  function needsReview(file, id) {
    const d = file.production?.departments?.[id];
    return !!(d && d.migrated && !d.reviewed);
  }
  function setScope(file, ids) {
    const added = [];
    for (const id of normalizeSelection(ids)) added.push(...addDepartment(file, id));
    return added;
  }
  function systemsOf(file, dept, { archived = false } = {}) {
    return Object.values(file.production?.systems ?? {}).filter((s) => s.dept === dept && (archived || !s.archived)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
  }
  function liveEquipment(file) {
    const p = file.production;
    if (!p) return [];
    return Object.values(p.equipment).filter((e) => !e.archived && !e.removed);
  }
  function isPopulated(file, id) {
    const p = file.production;
    if (!p) return false;
    return Object.values(p.systems).some((s) => s.dept === id) || Object.values(p.equipment).some((e) => e.ownerDept === id || (e.associated ?? []).some((a) => a.dept === id)) || Object.values(p.connections).some((c) => c.from?.dept === id || c.to?.dept === id);
  }
  function removalImpact(file, id, readiness2) {
    const p = prod(file);
    const systems = systemsOf(file, id);
    const sysIds = new Set(systems.map((s) => s.id));
    const owned = Object.values(p.equipment).filter((e) => !e.removed && e.ownerDept === id);
    const sharedOut = owned.filter((e) => (e.associated ?? []).some((a) => a.dept !== id));
    const sharedIn = Object.values(p.equipment).filter(
      (e) => !e.removed && e.ownerDept !== id && (e.associated ?? []).some((a) => a.dept === id)
    );
    const connections = Object.values(p.connections).filter((c) => c.from?.dept === id || c.to?.dept === id);
    const cases = owned.filter((e) => e.caseId);
    const legacyCases = Object.entries(p.caseAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
    const racks = Object.entries(p.rackAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
    const rentalworks = owned.filter((e) => e.rwRef?.icode || e.rwRef?.quote);
    const confirmed = owned.filter((e) => e.status === "confirmed");
    const deps = Object.values(p.dependencies).filter((d) => d.dept === id || d.fulfilledBy === id);
    const out = {
      dept: id,
      populated: isPopulated(file, id),
      systems,
      equipment: owned,
      shared: [...sharedOut, ...sharedIn],
      connections,
      cases,
      legacyCases,
      racks,
      rentalworks,
      approvals: confirmed,
      dependencies: deps,
      legacyData: systems.filter((s) => s.links?.ledWallId).map((s) => s.links.ledWallId),
      sysIds: [...sysIds]
    };
    if (readiness2) {
      const before = readiness2(file);
      const sim = clone(file);
      archiveDepartment(sim, id, {});
      const after = readiness2(sim);
      out.readiness = { before, after };
    }
    return out;
  }
  function archiveDepartment(file, id, { shared = "move-shared", reassignTo = null } = {}) {
    const p = prod(file);
    const st = p.departments[id];
    if (!st) return false;
    if (!isPopulated(file, id)) {
      delete p.departments[id];
      for (const [k, d] of Object.entries(p.dependencies)) if (d.dept === id) delete p.dependencies[k];
      log(file, "remove-empty-department", id);
      return true;
    }
    const archive = { at: now(), systems: [], equipment: [], moved: [] };
    for (const s of Object.values(p.systems)) {
      if (s.dept === id && !s.archived) {
        s.archived = true;
        s.archivedWithDept = true;
        archive.systems.push(s.id);
      }
    }
    for (const e of Object.values(p.equipment)) {
      if (e.removed) continue;
      const others = (e.associated ?? []).filter((a) => a.dept !== id);
      if (e.ownerDept === id) {
        if (others.length || e.shared) {
          const to = shared === "reassign" && reassignTo && isActive(file, reassignTo) ? reassignTo : "shared";
          archive.moved.push({ id: e.id, from: id, fromSystem: e.ownerSystem ?? null, to });
          e.ownerDept = to;
          e.ownerSystem = to === "shared" ? null : others.find((a) => a.dept === to)?.systemId ?? null;
          e.shared = to === "shared" ? true : e.shared;
        } else {
          e.archived = true;
          archive.equipment.push(e.id);
        }
      }
    }
    st.status = "archived";
    st.archivedAt = archive.at;
    st.archive = archive;
    log(file, "archive-department", id);
    return true;
  }
  function restoreDepartment(file, id) {
    const p = prod(file);
    const st = p.departments[id];
    if (!st || st.status !== "archived") return false;
    const a = st.archive ?? { systems: [], equipment: [], moved: [] };
    for (const sid of a.systems) if (p.systems[sid]) {
      p.systems[sid].archived = false;
      delete p.systems[sid].archivedWithDept;
    }
    for (const eid of a.equipment) if (p.equipment[eid]) p.equipment[eid].archived = false;
    for (const m of a.moved) {
      const e = p.equipment[m.id];
      if (e && e.ownerDept === m.to) {
        e.ownerDept = m.from;
        e.ownerSystem = m.fromSystem;
      }
    }
    st.status = "active";
    st.restoredAt = now();
    delete st.archive;
    delete st.archivedAt;
    if (getDept(id)?.parent) {
    }
    log(file, "restore-department", id);
    return true;
  }
  function addSystem(file, dept, fields = {}) {
    const d = getDept(dept);
    if (!d || d.container) throw new Error(`Systems belong to a work department, not ${dept}`);
    if (!isActive(file, dept)) throw new Error(`Add ${d.name} to the production scope first.`);
    const p = prod(file);
    const n = systemsOf(file, dept, { archived: true }).length;
    const id = fields.id ?? uid();
    p.systems[id] = {
      id,
      dept,
      type: fields.type ?? d.systemTypes[0]?.id ?? "group",
      name: (fields.name ?? `${cap(d.systemNoun ?? "system")} ${n + 1}`).trim(),
      order: fields.order ?? n,
      links: fields.links ?? {},
      settings: fields.settings ?? {},
      outputs: fields.outputs ?? [],
      supply: fields.supply ?? null,
      notes: fields.notes ?? "",
      createdAt: now(),
      origin: fields.origin ?? "manual"
    };
    log(file, "add-system", `${dept}:${p.systems[id].name}`);
    return p.systems[id];
  }
  function renameSystem(file, id, name) {
    const s = prod(file).systems[id];
    if (!s || !name?.trim()) return false;
    s.name = name.trim();
    return true;
  }
  function updateSystem(file, id, patch) {
    const s = prod(file).systems[id];
    if (!s) return false;
    Object.assign(s, patch);
    return true;
  }
  function removeSystem(file, id) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) return false;
    const eq = Object.values(p.equipment).filter((e) => !e.removed && e.ownerSystem === id);
    const refs = Object.values(p.equipment).filter((e) => (e.associated ?? []).some((a) => a.systemId === id));
    if (!eq.length && !refs.length && !s.links?.ledWallId) {
      delete p.systems[id];
      return "deleted";
    }
    s.archived = true;
    for (const e of eq) {
      if ((e.associated ?? []).some((a) => a.systemId !== id)) {
        e.ownerSystem = null;
        e.shared = true;
      } else e.archived = true;
    }
    return "archived";
  }
  function restoreSystem(file, id) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) return false;
    s.archived = false;
    for (const e of Object.values(p.equipment)) if (e.ownerSystem === id) e.archived = false;
    return true;
  }
  function duplicateSystem(file, id, { name } = {}) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) throw new Error("No such system");
    const copy = clone(s);
    copy.id = uid();
    copy.name = name ?? uniqueName(file, s.dept, `${s.name} copy`);
    copy.order = systemsOf(file, s.dept, { archived: true }).length;
    copy.createdAt = now();
    copy.origin = "duplicate";
    copy.duplicatedFrom = s.id;
    copy.archived = false;
    if (s.links?.ledWallId && file.ledWalls?.[s.links.ledWallId]) {
      const w = clone(file.ledWalls[s.links.ledWallId]);
      w.id = uid();
      w.name = copy.name;
      if (w.power?.breakouts) w.power.breakouts = w.power.breakouts.map((b) => ({ ...b, id: uid(), distroPortId: null }));
      if (w.data) w.data = { ...w.data, fibre: {}, confirmed: false };
      file.ledWalls[w.id] = w;
      copy.links = { ...copy.links, ledWallId: w.id };
    }
    p.systems[copy.id] = copy;
    for (const e of Object.values(p.equipment)) {
      if (e.removed || e.archived) continue;
      if (e.ownerSystem === s.id && !e.shared) {
        const ne = clone(e);
        ne.id = uid();
        ne.ownerSystem = copy.id;
        ne.status = "unconfirmed";
        ne.caseId = null;
        ne.legacy = void 0;
        delete ne.legacy;
        ne.associated = (ne.associated ?? []).map((a) => a.systemId === s.id ? { ...a, systemId: copy.id } : a);
        if (ne.calcKey) ne.calcKey = ne.calcKey;
        p.equipment[ne.id] = ne;
      } else if ((e.associated ?? []).some((a) => a.systemId === s.id) || e.ownerSystem === s.id && e.shared) {
        e.associated = [...e.associated ?? [], { dept: copy.dept, systemId: copy.id, kind: "reference" }];
      }
    }
    log(file, "duplicate-system", `${s.name} \u2192 ${copy.name}`);
    return copy;
  }
  function uniqueName(file, dept, base) {
    const names = new Set(systemsOf(file, dept, { archived: true }).map((s) => s.name));
    if (!names.has(base)) return base;
    for (let i = 2; ; i++) if (!names.has(`${base} ${i}`)) return `${base} ${i}`;
  }
  function dependencyList(file) {
    const out = [];
    const p = file.production ?? {};
    for (const id of activeDepts(file)) {
      const d = getDept(id);
      for (const dep of d.dependencies ?? []) {
        if (dep.when === "hasSystems" && !systemsOf(file, id).length) continue;
        const key2 = `${id}:${dep.id}`;
        const rec = p.dependencies?.[key2];
        let status = rec?.status ?? null;
        if (!status || status === "outstanding") status = isActive(file, dep.satisfiedBy) ? "internal" : "outstanding";
        out.push({ key: key2, dept: id, need: dep.id, label: dep.label, satisfiedBy: dep.satisfiedBy, status, provider: rec?.provider ?? null, note: rec?.note ?? "" });
      }
    }
    return out;
  }
  function setDependency(file, key2, { status, provider = null, note = "" }) {
    const [dept, need] = key2.split(":");
    prod(file).dependencies[key2] = { key: key2, dept, need, status, provider, note, at: now() };
  }
  function cap(s) {
    return s ? s[0].toUpperCase() + s.slice(1) : s;
  }

  // src/production/equipment.js
  var equipment_exports = {};
  __export(equipment_exports, {
    OWNER_SHARED: () => OWNER_SHARED,
    OWNER_UNASSIGNED: () => OWNER_UNASSIGNED,
    addEquipment: () => addEquipment,
    applyCalculated: () => applyCalculated,
    applyItems: () => applyItems,
    consolidated: () => consolidated,
    counts: () => counts,
    deptStats: () => deptStats,
    equipmentForDept: () => equipmentForDept,
    equipmentForSystem: () => equipmentForSystem,
    makeItem: () => makeItem,
    moveToShared: () => moveToShared,
    pullList: () => pullList,
    qtyOf: () => qtyOf,
    removeEquipment: () => removeEquipment,
    savePackage: () => savePackage,
    setOverride: () => setOverride,
    shareEquipment: () => shareEquipment,
    stripItem: () => stripItem,
    summary: () => summary,
    systemsWithEquipment: () => systemsWithEquipment,
    unshareEquipment: () => unshareEquipment,
    updateEquipment: () => updateEquipment
  });
  var PULLS = new Set(SUPPLY_SOURCES.filter((s) => s.pulls).map((s) => s.id));
  var OWNER_SHARED = "shared";
  var OWNER_UNASSIGNED = "unassigned";
  function qtyOf(e) {
    return e.override?.qty ?? e.qty ?? 0;
  }
  function checkOwner(file, dept) {
    if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) return;
    const d = getDept(dept);
    if (!d || d.container) throw new Error(`Unknown department ${dept}`);
    if (!isActive(file, dept)) throw new Error(`${d.name} is not in this show's production scope. Add the department first, or put the item in Shared resources.`);
  }
  function makeItem(fields) {
    return {
      id: fields.id ?? uid(),
      profileId: fields.profileId ?? null,
      name: (fields.name ?? "").trim() || "Unnamed item",
      manufacturer: fields.manufacturer ?? "",
      model: fields.model ?? "",
      category: fields.category ?? "",
      role: fields.role ?? "primary",
      qty: Math.max(0, Number(fields.qty ?? 1) || 0),
      ownerDept: fields.ownerDept ?? OWNER_UNASSIGNED,
      ownerSystem: fields.ownerSystem ?? null,
      associated: fields.associated ?? [],
      shared: !!fields.shared,
      supply: fields.supply ?? "company",
      provider: fields.provider ?? "",
      caseId: fields.caseId ?? null,
      rwRef: fields.rwRef ?? null,
      notes: fields.notes ?? "",
      origin: fields.origin ?? "manual",
      status: fields.status ?? "unconfirmed",
      createdAt: now(),
      ...fields.calcKey ? { calcKey: fields.calcKey, calcQty: fields.qty ?? 0 } : {},
      ...fields.packageId ? { packageId: fields.packageId } : {},
      ...fields.templateId ? { templateId: fields.templateId } : {},
      ...fields.legacy ? { legacy: fields.legacy } : {}
    };
  }
  function addEquipment(file, fields) {
    checkOwner(file, fields.ownerDept ?? OWNER_UNASSIGNED);
    if (fields.ownerSystem) {
      const s = file.production?.systems?.[fields.ownerSystem];
      if (!s || s.dept !== fields.ownerDept) throw new Error("That system belongs to another department.");
    }
    const p = prod(file);
    const e = makeItem({ origin: "manual", ...fields });
    p.equipment[e.id] = e;
    return e;
  }
  function updateEquipment(file, id, patch) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (patch.ownerDept && patch.ownerDept !== e.ownerDept) checkOwner(file, patch.ownerDept);
    const allowed = ["name", "manufacturer", "model", "category", "role", "supply", "provider", "caseId", "rwRef", "notes", "status", "ownerDept", "ownerSystem", "shared", "profileId"];
    for (const k of allowed) if (k in patch) e[k] = patch[k];
    if ("qty" in patch) {
      const q2 = Math.max(0, Number(patch.qty) || 0);
      if (e.calcKey) setOverride(file, id, q2);
      else e.qty = q2;
    }
    e.updatedAt = now();
    return e;
  }
  function setOverride(file, id, qty, by = "") {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (qty === null || qty === void 0 || e.calcKey && Number(qty) === e.calcQty) {
      delete e.override;
    } else {
      e.override = { qty: Math.max(0, Number(qty) || 0), at: now(), by, calcQtyAtOverride: e.calcQty ?? e.qty };
    }
    return e;
  }
  function removeEquipment(file, id, { fromDept = null, force = false } = {}) {
    const p = prod(file);
    const e = p.equipment[id];
    if (!e) return "missing";
    if (fromDept && e.ownerDept !== fromDept && (e.associated ?? []).some((a) => a.dept === fromDept)) {
      e.associated = e.associated.filter((a) => a.dept !== fromDept);
      return "detached";
    }
    const protectedRec = e.status === "confirmed" || e.caseId || e.rwRef?.icode || e.legacy;
    if (protectedRec && !force) {
      e.removed = true;
      e.removedAt = now();
      return "marked-removed";
    }
    delete p.equipment[id];
    for (const [k, a] of Object.entries(p.allocations)) if (a.equipmentId === id) delete p.allocations[k];
    return "deleted";
  }
  function shareEquipment(file, id, dept, systemId = null, { qty = null, kind = "reference" } = {}) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    checkOwner(file, dept);
    e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && a.systemId === systemId));
    e.associated.push({ dept, systemId, kind, ...qty ? { qty } : {} });
    if (kind === "allocation" && qty) {
      const aid = uid();
      prod(file).allocations[aid] = { id: aid, equipmentId: id, dept, systemId, qty };
    }
    return e;
  }
  function unshareEquipment(file, id, dept, systemId = null) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && (systemId === null || a.systemId === systemId)));
    for (const [k, a] of Object.entries(prod(file).allocations)) if (a.equipmentId === id && a.dept === dept) delete prod(file).allocations[k];
    return e;
  }
  function moveToShared(file, id) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (e.ownerDept && e.ownerDept !== OWNER_SHARED && e.ownerDept !== OWNER_UNASSIGNED) {
      e.associated = [...(e.associated ?? []).filter((a) => a.dept !== e.ownerDept), { dept: e.ownerDept, systemId: e.ownerSystem, kind: "reference" }];
    }
    e.ownerDept = OWNER_SHARED;
    e.ownerSystem = null;
    e.shared = true;
    return e;
  }
  function applyCalculated(file, systemId, items, { source = "calculation" } = {}) {
    const p = prod(file);
    const s = p.systems[systemId];
    if (!s) throw new Error("No such system");
    const existing = Object.values(p.equipment).filter((e) => e.ownerSystem === systemId && e.origin === "calculated" && e.calcKey);
    const byKey = new Map(existing.map((e) => [e.calcKey, e]));
    const seen = /* @__PURE__ */ new Set();
    const res = { added: 0, updated: 0, unchanged: 0, stale: 0, removed: 0 };
    for (const it of items) {
      if (!it.calcKey) throw new Error("Calculated items need a calcKey");
      seen.add(it.calcKey);
      const q2 = Math.max(0, Number(it.qty) || 0);
      const cur = byKey.get(it.calcKey);
      if (!cur) {
        const supply = it.supply ?? (source === "template" ? "tbd" : void 0);
        const e = makeItem({ ...it, ...supply ? { supply } : {}, qty: q2, origin: "calculated", ownerDept: s.dept, ownerSystem: systemId, calcSource: source });
        e.calcSource = source;
        p.equipment[e.id] = e;
        res.added++;
        continue;
      }
      delete cur.calcStale;
      const changed = cur.calcQty !== q2 || cur.name !== (it.name ?? cur.name);
      if (cur.override && cur.calcQty !== q2) cur.override.calcChanged = true;
      cur.calcQty = q2;
      cur.qty = q2;
      for (const k of ["name", "profileId", "category", "role", "manufacturer", "model"]) if (it[k] !== void 0) cur[k] = it[k];
      cur.calcAt = now();
      changed ? res.updated++ : res.unchanged++;
    }
    for (const e of existing) {
      if (seen.has(e.calcKey)) continue;
      if (e.override || e.status === "confirmed" || e.caseId || e.rwRef?.icode) {
        e.calcStale = true;
        e.calcQty = 0;
        e.qty = 0;
        res.stale++;
      } else {
        delete p.equipment[e.id];
        res.removed++;
      }
    }
    s.calculatedAt = now();
    return res;
  }
  function equipmentForDept(file, dept, { systemId } = {}) {
    return Object.values(file.production?.equipment ?? {}).filter((e) => {
      if (e.removed || e.archived) return false;
      const own = e.ownerDept === dept && (systemId === void 0 || e.ownerSystem === systemId);
      const assoc = (e.associated ?? []).some((a) => a.dept === dept && (systemId === void 0 || a.systemId === systemId));
      return own || assoc;
    });
  }
  function equipmentForSystem(file, systemId) {
    return Object.values(file.production?.equipment ?? {}).filter(
      (e) => !e.removed && !e.archived && (e.ownerSystem === systemId || (e.associated ?? []).some((a) => a.systemId === systemId))
    );
  }
  function counts(file, e) {
    if (e.removed || e.archived) return false;
    if (e.ownerDept === OWNER_SHARED || e.ownerDept === OWNER_UNASSIGNED) return true;
    return isActive(file, e.ownerDept);
  }
  function key(e) {
    return e.profileId ? `p:${e.profileId}` : `n:${(e.manufacturer + " " + e.model + " " + e.name).toLowerCase().replace(/\s+/g, " ").trim()}`;
  }
  function consolidated(file) {
    const rows = /* @__PURE__ */ new Map();
    for (const e of Object.values(file.production?.equipment ?? {})) {
      if (!counts(file, e)) continue;
      const k = key(e);
      let r = rows.get(k);
      if (!r) {
        r = { key: k, name: e.name, manufacturer: e.manufacturer, model: e.model, category: e.category, profileId: e.profileId, total: 0, pull: 0, bySupply: {}, depts: /* @__PURE__ */ new Set(), records: [], icodes: /* @__PURE__ */ new Set() };
        rows.set(k, r);
      }
      const q2 = qtyOf(e);
      r.total += q2;
      if (PULLS.has(e.supply)) r.pull += q2;
      r.bySupply[e.supply] = (r.bySupply[e.supply] ?? 0) + q2;
      r.depts.add(e.ownerDept);
      for (const a of e.associated ?? []) r.depts.add(a.dept);
      r.records.push(e.id);
      if (e.rwRef?.icode) r.icodes.add(e.rwRef.icode);
    }
    return [...rows.values()].map((r) => ({ ...r, depts: [...r.depts], icodes: [...r.icodes] })).sort((a, b) => (a.category || "").localeCompare(b.category || "") || a.name.localeCompare(b.name));
  }
  function pullList(file) {
    return consolidated(file).filter((r) => r.pull > 0).map((r) => ({ ...r, qty: r.pull }));
  }
  function summary(file) {
    const rows = consolidated(file);
    const live = Object.values(file.production?.equipment ?? {}).filter((e) => counts(file, e));
    return {
      lines: rows.length,
      total: rows.reduce((a, r) => a + r.total, 0),
      pull: rows.reduce((a, r) => a + r.pull, 0),
      external: rows.reduce((a, r) => a + (r.total - r.pull), 0),
      unconfirmed: live.filter((e) => e.status !== "confirmed").length,
      confirmed: live.filter((e) => e.status === "confirmed").length,
      tbd: live.filter((e) => e.supply === "tbd").length,
      unassigned: live.filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
      shared: live.filter((e) => e.ownerDept === OWNER_SHARED || (e.associated ?? []).length > 0).length,
      overridden: live.filter((e) => e.override).length
    };
  }
  function deptStats(file, dept) {
    const eq = equipmentForDept(file, dept);
    return {
      // equipment groups (type 'shared') are not counted as screens/systems
      systems: systemsOf(file, dept).filter((s) => s.type !== "shared").length,
      equipment: eq.reduce((a, e) => a + qtyOf(e), 0),
      lines: eq.length,
      unconfirmed: eq.filter((e) => e.status !== "confirmed").length,
      tbd: eq.filter((e) => e.supply === "tbd").length
    };
  }
  function savePackage(file, { name, dept, items }) {
    const id = uid();
    prod(file).packages[id] = { id, name, dept, items: items.map(stripItem), createdAt: now() };
    return prod(file).packages[id];
  }
  function stripItem(e) {
    return { name: e.name, manufacturer: e.manufacturer ?? "", model: e.model ?? "", category: e.category ?? "", role: e.role ?? "primary", qty: qtyOf(e) || e.qty || 1, profileId: e.profileId ?? null, supply: e.supply ?? "company", notes: e.notes ?? "" };
  }
  function applyItems(file, { dept, systemId = null, items, origin = "package", packageId = null, templateId = null }) {
    checkOwner(file, dept);
    const p = prod(file);
    const made = [];
    for (const it of items) {
      const e = makeItem({ ...stripItem(it), supply: it.supply ?? "company", ownerDept: dept, ownerSystem: systemId, origin, packageId, templateId });
      p.equipment[e.id] = e;
      made.push(e);
    }
    return made;
  }
  function systemsWithEquipment(file, dept) {
    return systemsOf(file, dept).map((s) => ({ system: s, equipment: equipmentForSystem(file, s.id) }));
  }

  // src/production/connections.js
  var connections_exports = {};
  __export(connections_exports, {
    addConnection: () => addConnection,
    assignCable: () => assignCable,
    assignRack: () => assignRack,
    connectionsFor: () => connectionsFor,
    isCrossDept: () => isCrossDept,
    legacyCableDept: () => legacyCableDept,
    legacyCablesFor: () => legacyCablesFor,
    racksFor: () => racksFor,
    removeConnection: () => removeConnection
  });
  function addConnection(file, { from, to, type = "SDI", length = null, qty = 1, loom = "", caseId = null, cableId = null, notes = "" }) {
    for (const ep of [from, to]) {
      if (!ep) throw new Error("A connection needs two endpoints");
      if (ep.external) continue;
      if (!getDept(ep.dept)) throw new Error(`Unknown department ${ep.dept}`);
      if (!isActive(file, ep.dept) && ep.dept !== "shared") throw new Error(`${getDept(ep.dept).name} is not in scope. Use an external endpoint instead.`);
    }
    const id = uid();
    prod(file).connections[id] = { id, from, to, type, length, qty, loom, caseId, cableId, notes, createdAt: now() };
    return prod(file).connections[id];
  }
  function removeConnection(file, id) {
    delete prod(file).connections[id];
  }
  function connectionsFor(file, dept, systemId) {
    return Object.values(file.production?.connections ?? {}).filter(
      (c) => [c.from, c.to].some((ep) => ep && !ep.external && ep.dept === dept && (systemId === void 0 || ep.systemId === systemId))
    );
  }
  function isCrossDept(c) {
    const a = c.from?.external ? "external" : c.from?.dept;
    const b = c.to?.external ? "external" : c.to?.dept;
    return a !== b;
  }
  function legacyCableDept(file, cable) {
    const a = file.production?.cableAssignments?.[cable.id];
    if (a) return a.dept;
    const o = String(cable.origin ?? "");
    if (o.startsWith("led:")) return "screens";
    if (o.startsWith("srv") || o.startsWith("server")) return "servers";
    const dev = (pid) => file.devices?.[file.ports?.[pid]?.deviceId];
    const own = (d) => d ? file.production?.equipment && Object.values(file.production.equipment).find((e) => e.legacy?.deviceId === d.id)?.ownerDept : null;
    const s = own(dev(cable.source_port_id));
    const t = own(dev(cable.destination_port_id));
    if (s && s === t) return s;
    return s || t ? "shared" : "unassigned";
  }
  function assignCable(file, cableId, dept, systemId = null) {
    prod(file).cableAssignments[cableId] = { dept, systemId };
  }
  function legacyCablesFor(file, dept) {
    return Object.values(file.cables ?? {}).filter((c) => legacyCableDept(file, c) === dept);
  }
  function assignRack(file, rackId, dept, systemId = null) {
    if (dept !== "shared" && !isActive(file, dept)) throw new Error(`${getDept(dept)?.name ?? dept} is not in scope.`);
    prod(file).rackAssignments[rackId] = { dept, systemId };
  }
  function racksFor(file, dept) {
    return Object.values(file.racks ?? {}).filter((r) => (file.production?.rackAssignments?.[r.id]?.dept ?? "shared") === dept);
  }

  // src/production/calc.js
  var calc_exports = {};
  __export(calc_exports, {
    CALCULATORS: () => CALCULATORS,
    calculatorFor: () => calculatorFor,
    cameraCalc: () => cameraCalc,
    riggingCalc: () => riggingCalc,
    screenCalc: () => screenCalc,
    serverCalc: () => serverCalc,
    switchingCalc: () => switchingCalc
  });
  function screenCalc(file, system, derivedLed2) {
    const wid = system.links?.ledWallId;
    const w = wid ? file.ledWalls?.[wid] : null;
    if (!w) return null;
    const d = (derivedLed2 ?? []).find((x2) => x2.wall?.id === wid);
    const tile = file.gearProfiles?.[w.tileProfileId];
    const tileName = tile?.name ?? (w.tileProfileId ? w.tileProfileId : null);
    const tiles = d?.tiles ?? w.cols * w.rows;
    const spares = d?.spares ?? Math.ceil(tiles * (w.sparesPct ?? 0) / 100);
    const items = [];
    if (tileName && tiles > 0) {
      items.push({ calcKey: "tiles", name: tileName, profileId: w.tileProfileId, category: "LED tiles", role: "primary", qty: tiles });
      if (spares > 0) items.push({ calcKey: "spares", name: `${tileName} (spare)`, profileId: w.tileProfileId, category: "LED tiles", role: "spare", qty: spares });
    }
    if (d) {
      if (d.processors > 0) items.push({ calcKey: "processors", name: "LED processor", category: "LED processing", role: "primary", qty: d.processors, note: d.procBackup ? "includes backup" : "" });
      if (d.xds > 0) items.push({ calcKey: "xds", name: "Data distribution unit (XD)", category: "Data distribution", role: "primary", qty: d.xds });
      if (d.breakouts > 0) items.push({ calcKey: "breakouts", name: "Power breakout", category: "Power distribution", role: "support", qty: d.breakouts });
      if (d.homeruns?.length) items.push({ calcKey: "homeruns", name: "Power homerun", category: "Power distribution", role: "support", qty: d.homeruns.length });
      if (d.runs > 0) items.push({ calcKey: "datarun", name: "Data run (etherCON)", category: "Data distribution", role: "support", qty: d.runs });
    } else {
      const xd = Number(w.data?.xdCount) || 0;
      if (xd > 0) items.push({ calcKey: "xds", name: "Data distribution unit (XD)", category: "Data distribution", role: "primary", qty: xd });
      const bo = w.power?.breakouts?.length ?? 0;
      if (bo > 0) items.push({ calcKey: "breakouts", name: "Power breakout", category: "Power distribution", role: "support", qty: bo });
    }
    return items;
  }
  function cameraCalc(file, system) {
    const c = system.settings?.chain ?? {};
    const parts = [
      ["body", "Camera body", "Camera bodies", "primary"],
      ["lens", "Lens", "Lenses", "primary"],
      ["support", "Camera support", "Tripods", "support"],
      ["ccu", "CCU", "CCUs", "primary"],
      ["rcp", "Remote control panel", "Remote panels", "primary"],
      ["viewfinder", "Viewfinder", "Viewfinders", "accessory"],
      ["zoom", "Zoom demand", "Zoom demands", "accessory"],
      ["focus", "Focus demand", "Focus demands", "accessory"],
      ["return", "Camera return monitor", "Camera returns", "accessory"]
    ];
    const items = [];
    for (const [k, generic, category, role] of parts) {
      const v = c[k];
      if (!v) continue;
      items.push({ calcKey: k, name: typeof v === "string" && v !== "yes" ? v : generic, category, role, qty: 1 });
    }
    const ft = Number(c.fiberFt) || 0;
    if (ft > 0) items.push({ calcKey: "fiber", name: `Camera fiber (SMPTE) \xB7 ${ft} ft`, category: "Camera fiber", role: "support", qty: 1 });
    return items;
  }
  function switchingCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    if (s.frame) items.push({ calcKey: "frame", name: s.frame, category: "Switcher frames", role: "primary", qty: 1 });
    if (Number(s.surfaces) > 0) items.push({ calcKey: "surface", name: s.surfaceModel || "Control surface", category: "Control surfaces", role: "primary", qty: Number(s.surfaces) });
    if (Number(s.multiviewers) > 0) items.push({ calcKey: "mv", name: "Multiviewer output display", category: "Multiviewers", role: "primary", qty: Number(s.multiviewers) });
    if (Number(s.monitors) > 0) items.push({ calcKey: "monitors", name: "Preview / program monitor", category: "Monitors", role: "primary", qty: Number(s.monitors) });
    return items;
  }
  function serverCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    const n = Number(s.primary) || 0;
    if (n > 0) {
      items.push({ calcKey: "primary", name: s.model ? `${s.model} (primary)` : "Media server (primary)", category: "Media servers", role: "primary", qty: n });
      if (s.backup) items.push({ calcKey: "backup", name: s.model ? `${s.model} (backup)` : "Media server (backup)", category: "Media servers", role: "spare", qty: n });
    }
    const adapters = (system.outputs ?? []).filter((o) => o.adapter).length;
    if (adapters) items.push({ calcKey: "adapters", name: "Output adapter / converter", category: "Output adapters", role: "support", qty: adapters * (s.backup ? 2 : 1) });
    return items;
  }
  function riggingCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    const motors = Number(s.motors) || 0;
    if (motors > 0) {
      items.push({ calcKey: "motors", name: s.motorType || "Chain motor", category: "Motors", role: "primary", qty: motors });
      items.push({ calcKey: "motorcables", name: "Motor cable", category: "Motor cables", role: "support", qty: motors });
      const ch = Number(s.channelsPerController) || 0;
      if (ch > 0) items.push({ calcKey: "controllers", name: `Motor controller (${ch}-way)`, category: "Motor controllers", role: "primary", qty: Math.ceil(motors / ch) });
    }
    return items;
  }
  var CALCULATORS = {
    screens: screenCalc,
    cameras: cameraCalc,
    switching: switchingCalc,
    servers: serverCalc,
    rigging: riggingCalc
  };
  function calculatorFor(dept) {
    return CALCULATORS[dept] ?? null;
  }

  // src/production/readiness.js
  var readiness_exports = {};
  __export(readiness_exports, {
    deptRequirements: () => deptRequirements,
    globalRequirements: () => globalRequirements,
    inactiveDepartments: () => inactiveDepartments,
    pct: () => pct,
    readiness: () => readiness,
    reviewItems: () => reviewItems,
    scopedPlan: () => scopedPlan,
    stepApplies: () => stepApplies
  });
  var R = (id, label2, done, extra = {}) => ({ id, label: label2, done: !!done, ...extra });
  function globalRequirements(file) {
    const s = file.show ?? {};
    const named = !!(s.name ?? "").trim() && !/^(untitled|new) show$/i.test((s.name ?? "").trim());
    return [
      R("show:name", "The show has a name", named, { fix: { prod: "info" } }),
      R("show:date", "The show has a date", !!s.showDate, { fix: { prod: "info" } }),
      R("show:venue", "The venue is named", !!(s.venueName ?? "").trim(), { fix: { prod: "info" } }),
      R("scope:defined", "The production scope has at least one department or equipment item", !isEmptyScope(file), { fix: { prod: "scope" } })
    ];
  }
  function stepKey(step) {
    return step.view ? `${step.tool}/${step.view}` : step.tool;
  }
  function stepApplies(file, step) {
    const rule = PLAN_STEP_RULES[stepKey(step)] ?? PLAN_STEP_RULES[step.tool];
    if (!rule) return true;
    if (rule.always) return true;
    if (rule.ops) return !isEmptyScope(file);
    const deptOn = (rule.depts ?? []).some((d) => isActive(file, d));
    if (deptOn) return true;
    if (rule.orRacks && Object.keys(file.racks ?? {}).length > 0) return true;
    return false;
  }
  function scopedPlan(file, plan) {
    return (plan ?? []).filter((s) => stepApplies(file, s));
  }
  function deptRequirements(file, dept, appReadiness) {
    const d = getDept(dept);
    const out = [];
    const systems = systemsOf(file, dept);
    const eq = equipmentForDept(file, dept);
    if (dept === "additional") {
      out.push(R(`${dept}:items`, "At least one equipment item is listed", eq.length > 0, { dept, fix: { prod: dept } }));
    } else {
      out.push(R(`${dept}:systems`, `At least one ${d.systemNoun} is set up`, systems.some((s) => s.type !== "shared"), { dept, fix: { prod: dept } }));
    }
    for (const s of systems) {
      const own = equipmentForSystem(file, s.id);
      if (s.type === "shared") {
        continue;
      } else if (dept === "screens") {
        const w = s.links?.ledWallId ? file.ledWalls?.[s.links.ledWallId] : null;
        out.push(R(`${s.id}:design`, `${s.name}: tile model and size are set`, !!(w && w.tileProfileId && w.cols > 0 && w.rows > 0), { dept, system: s.id, fix: { tool: "led", view: "wall" } }));
      } else if (dept === "servers") {
        out.push(R(`${s.id}:eq`, `${s.name}: server hardware is listed`, own.some((e) => e.role === "primary" && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
        const outs = s.outputs ?? [];
        out.push(R(`${s.id}:outs`, `${s.name}: every output has a destination`, outs.length > 0 && outs.every((o) => o.dest?.kind), { dept, system: s.id, fix: { prod: dept } }));
      } else {
        out.push(R(`${s.id}:eq`, `${s.name}: primary equipment is listed`, own.some((e) => e.role === "primary" && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
      }
    }
    if (dept === "screens" && appReadiness?.led && systems.length) {
      for (const c of appReadiness.led.checks ?? []) out.push(R(`led:${c.label}`, `Screens: ${c.label}`, c.ok, { dept, fix: { tool: "led", view: c.view ?? "wall" }, app: true }));
    }
    if (dept === "rigging") {
      const ap = file.production?.departments?.rigging?.settings?.approval;
      out.push(R("rigging:approval", "Rigging plan approval reference recorded (qualified rigger/engineer)", !!ap?.ref, { dept, fix: { prod: "rigging" } }));
    }
    if (eq.length) {
      const tbd = eq.filter((e) => e.supply === "tbd");
      out.push(R(`${dept}:supply`, `Every item has a supply source (${tbd.length} to be determined)`, tbd.length === 0, { dept, fix: { prod: dept } }));
    }
    for (const dep of dependencyList(file).filter((x2) => x2.dept === dept)) {
      out.push(R(`dep:${dep.key}`, `${dep.label}: ${dep.status === "outstanding" ? "outstanding" : dep.status}`, dep.status !== "outstanding", { dept, dependency: dep.key, fix: { prod: dept } }));
    }
    return out;
  }
  function reviewItems(file) {
    const eq = Object.values(file.production?.equipment ?? {}).filter((e) => !e.removed && !e.archived && e.ownerDept === "unassigned");
    return eq.length ? [R("review:unassigned", `${eq.length} equipment record(s) need an owner`, false, { fix: { prod: "equipment" }, review: true })] : [];
  }
  function readiness(file, { plan = null, appReadiness = null } = {}) {
    const global = globalRequirements(file);
    const steps = scopedPlan(file, plan).filter((s) => s.tool !== "home").map(
      (s) => R(`plan:${stepKey(s)}`, s.title, s.done, { plan: true, fix: { tool: s.tool, view: s.view ?? null } })
    );
    const depts = {};
    const migrationReview = [];
    for (const id of activeDepts(file)) {
      let reqs = deptRequirements(file, id, appReadiness);
      if (needsReview(file, id)) {
        for (const r of reqs) if (!r.app && !r.done) migrationReview.push({ ...r, review: true, migrated: true });
        reqs = reqs.filter((r) => r.app);
      }
      const done2 = reqs.filter((r) => r.done).length;
      depts[id] = { id, name: getDept(id).name, reqs, done: done2, total: reqs.length, pct: pct(done2, reqs.length) };
    }
    const all = [...global, ...steps, ...Object.values(depts).flatMap((d) => d.reqs)];
    const done = all.filter((r) => r.done).length;
    return {
      empty: isEmptyScope(file),
      global,
      steps,
      depts,
      review: [...reviewItems(file), ...migrationReview],
      done,
      total: all.length,
      pct: pct(done, all.length),
      outstanding: all.filter((r) => !r.done)
    };
  }
  function pct(done, total) {
    if (!total) return 0;
    return Math.round(done / total * 100);
  }
  function inactiveDepartments(file) {
    return DEPARTMENTS.filter((d) => !d.container && !isActive(file, d.id)).map((d) => d.id);
  }

  // src/production/templates.js
  var templates_exports = {};
  __export(templates_exports, {
    BUILTIN: () => BUILTIN,
    CALCS: () => CALCS,
    allTemplates: () => allTemplates,
    applyTemplate: () => applyTemplate,
    byLevel: () => byLevel,
    deleteUserTemplate: () => deleteUserTemplate,
    deptToTemplate: () => deptToTemplate,
    getTemplate: () => getTemplate,
    preview: () => preview,
    qtyOf: () => qtyOf,
    saveUserTemplate: () => saveUserTemplate,
    showToTemplate: () => showToTemplate,
    systemToTemplate: () => systemToTemplate,
    templateItemCount: () => templateItemCount,
    userTemplates: () => userTemplates
  });
  var T = (name, qty, category, role = "primary") => ({ name, qty, category, role, supply: "tbd" });
  var CAMERA_CHAIN = {
    id: "sys-camera-chain",
    level: "system",
    dept: "cameras",
    name: "Individual Camera Chain",
    description: "One camera chain: body, lens, support, CCU, RCP, viewfinder and demands, with fiber and support gear.",
    systems: [{
      name: "CAM {n}",
      type: "hard",
      settings: { chain: { body: "Camera body", lens: "Lens", support: "Tripod / pedestal", ccu: "CCU", rcp: "RCP", viewfinder: "Viewfinder", zoom: "Zoom demand", focus: "Focus demand" } },
      items: [T("Camera fiber (SMPTE)", 1, "Camera fiber", "support"), T("Camera accessory kit", 1, "Accessories", "accessory")]
    }]
  };
  var BUILTIN = [
    // ---------------- show templates
    { id: "show-blank", level: "show", name: "Blank Show", description: "No departments. Add only what the show needs.", departments: [] },
    {
      id: "show-led",
      level: "show",
      name: "LED Only",
      description: "Screens department with one LED wall. Rigging recorded as externally supplied.",
      departments: ["screens"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }],
      dependencies: [{ key: "screens:rigging", status: "external", provider: "Another vendor" }]
    },
    {
      id: "show-led-rig",
      level: "show",
      name: "LED and Rigging",
      description: "Screens with one LED wall plus a Rigging department with one flown system.",
      departments: ["screens", "rigging"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }, { dept: "rigging", name: "Screen rig", type: "flown" }]
    },
    {
      id: "show-playback",
      level: "show",
      name: "Playback Package",
      description: "Servers department with a primary and backup playback system.",
      departments: ["servers"],
      deptTemplates: ["dept-servers-pb"]
    },
    { id: "show-camera", level: "show", name: "Camera Package", description: "Cameras only: four camera chains.", departments: ["cameras"], deptTemplates: ["dept-four-cam"] },
    {
      id: "show-flypack",
      level: "show",
      name: "Flypack",
      description: "Cameras, switching and engineering in a compact package.",
      departments: ["cameras", "switching", "engineering"],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng"]
    },
    {
      id: "show-imag",
      level: "show",
      name: "Full IMAG",
      description: "Screens, cameras, switching and engineering for image magnification.",
      departments: ["screens", "cameras", "switching", "engineering"],
      systems: [{ dept: "screens", name: "Stage Left LED Wall", type: "led-wall", screen: true }, { dept: "screens", name: "Stage Right LED Wall", type: "led-wall", screen: true }],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng"]
    },
    {
      id: "show-full",
      level: "show",
      name: "Full Production",
      description: "Every department: screens, rigging, cameras, switching, engineering, servers and additional equipment.",
      departments: ["screens", "rigging", "cameras", "switching", "engineering", "servers", "additional"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }, { dept: "rigging", name: "Main rig", type: "flown" }],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng", "dept-servers-pb"]
    },
    // ---------------- department templates
    {
      id: "dept-led-proc",
      level: "department",
      dept: "screens",
      name: "Standard LED Processing Package",
      description: "Processing and data distribution support for a screen system.",
      systems: [{ name: "Shared screen equipment", type: "shared", items: [T("LED processor", 2, "LED processing"), T("Fiber converter / data distribution unit", 2, "Data distribution"), T("Processing rack", 1, "Frames & hardware", "support"), T("Fiber reel", 2, "Fibre", "support"), T("Spare data cable kit", 1, "Data distribution", "spare")] }]
    },
    {
      id: "dept-four-cam",
      level: "department",
      dept: "cameras",
      name: "Four-Camera PPU",
      description: "Four individual camera chains.",
      systems: [1, 2, 3, 4].map((n) => ({ ...CAMERA_CHAIN.systems[0], name: `CAM ${n}` }))
    },
    {
      id: "dept-switching",
      level: "department",
      dept: "switching",
      name: "Switching Package",
      description: "Production switcher with control surface, multiviewer and monitoring.",
      systems: [{ name: "Production switcher", type: "switcher", settings: { frame: "Production switcher frame", surfaces: 1, multiviewers: 2, monitors: 2 }, items: [T("Switcher control network kit", 1, "Control network", "support")] }]
    },
    {
      id: "dept-eng",
      level: "department",
      dept: "engineering",
      name: "Engineering Package",
      description: "Engineering rack with router, sync, conversion and monitoring.",
      systems: [{ name: "Engineering rack", type: "eng-rack", items: [T("Video router", 1, "Video routers"), T("Sync / reference generator", 1, "Reference & sync"), T("Distribution amplifier", 2, "Distribution amplifiers"), T("Converter kit", 1, "Conversion"), T("Waveform / vectorscope", 1, "Test equipment"), T("Rack patch panel", 1, "Patch panels", "support")] }]
    },
    {
      id: "dept-servers-pb",
      level: "department",
      dept: "servers",
      name: "Primary and Backup Server Package",
      description: "Primary and backup media servers with KVM, control and network.",
      systems: [{ name: "Playback System A", type: "playback", settings: { primary: 1, backup: true }, items: [T("KVM extender", 1, "KVM", "support"), T("Control workstation", 1, "Control workstations"), T("Network switch", 1, "Network switches", "support"), T("UPS", 1, "UPS", "support")] }]
    },
    // ---------------- system and equipment templates
    CAMERA_CHAIN,
    {
      id: "sys-director-ws",
      level: "system",
      dept: "engineering",
      name: "Director Workstation",
      description: "Director position: multiview monitors, comms and tally.",
      systems: [{ name: "Director workstation", type: "workstation", items: [T("Multiview monitor", 2, "Monitoring"), T("Comms panel", 1, "Network"), T("Tally interface", 1, "Monitoring", "support")] }]
    },
    {
      id: "sys-eng-ws",
      level: "system",
      dept: "engineering",
      name: "Engineering Workstation",
      description: "Engineer position: scopes, monitoring and test gear.",
      systems: [{ name: "Engineering workstation", type: "workstation", items: [T("Waveform / vectorscope", 1, "Test equipment"), T("Reference monitor", 1, "Monitoring"), T("Test signal generator", 1, "Test equipment")] }]
    },
    {
      id: "sys-server-rack",
      level: "system",
      dept: "servers",
      name: "Server Rack",
      description: "A server rack with KVM, network and UPS. No PPU needed.",
      systems: [{ name: "Server rack", type: "media-server", settings: { primary: 2, backup: false }, items: [T("Rack", 1, "Racks", "support"), T("KVM switch", 1, "KVM", "support"), T("Network switch", 1, "Network switches", "support"), T("UPS", 1, "UPS", "support")] }]
    },
    {
      id: "eq-fiber-dist",
      level: "equipment",
      name: "Fiber Distribution Package",
      description: "Fiber reels and converters for a long run.",
      items: [T("Tactical fiber reel", 2, "Fiber transport", "support"), T("Fiber converter pair", 2, "Fiber transport"), T("Fiber cleaning kit", 1, "Fiber transport", "accessory")]
    },
    {
      id: "eq-support-kit",
      level: "equipment",
      name: "Support Gear Kit",
      description: "General cable and support gear for any system.",
      items: [T("Power cable kit", 1, "Cables", "support"), T("Cable ramp", 2, "Hardware", "support"), T("Tool kit", 1, "Tools", "support"), T("Gaffer tape (case)", 1, "Consumables", "support")]
    }
  ];
  var KEY = "glprod.templates.v1";
  var memStore = {};
  function storage() {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }
  function userTemplates() {
    const s = storage();
    if (!s) return Object.values(memStore);
    try {
      return Object.values(JSON.parse(s.getItem(KEY) ?? "{}"));
    } catch {
      return [];
    }
  }
  function writeUser(map) {
    const s = storage();
    if (!s) {
      memStore = map;
      return;
    }
    s.setItem(KEY, JSON.stringify(map));
  }
  function saveUserTemplate(t) {
    const map = Object.fromEntries(userTemplates().map((x2) => [x2.id, x2]));
    const rec = { ...clone(t), id: t.id ?? `user-${uid()}`, user: true, savedAt: now() };
    map[rec.id] = rec;
    writeUser(map);
    return rec;
  }
  function deleteUserTemplate(id) {
    const map = Object.fromEntries(userTemplates().map((x2) => [x2.id, x2]));
    delete map[id];
    writeUser(map);
  }
  function allTemplates() {
    return [...BUILTIN.map((t) => ({ ...t, builtin: true })), ...userTemplates()];
  }
  function byLevel(level) {
    return allTemplates().filter((t) => t.level === level);
  }
  function getTemplate(id) {
    return allTemplates().find((t) => t.id === id) ?? null;
  }
  function preview(t) {
    const lines = [];
    const depts = new Set(t.departments ?? (t.dept ? [t.dept] : []));
    const systems = [];
    const collect = (tt, dept) => {
      for (const s of tt.systems ?? []) {
        const d = s.dept ?? dept ?? tt.dept;
        depts.add(d);
        systems.push({ dept: d, name: s.name, type: s.type });
        for (const it of s.items ?? []) lines.push({ dept: d, system: s.name, ...it });
        if (s.settings?.chain) for (const [k, v] of Object.entries(s.settings.chain)) lines.push({ dept: d, system: s.name, name: v, qty: 1, calculated: true, part: k });
      }
      for (const it of tt.items ?? []) lines.push({ dept: dept ?? null, system: null, ...it });
    };
    collect(t);
    for (const id of t.deptTemplates ?? []) {
      const dt = getTemplate(id);
      if (dt) collect(dt, dt.dept);
    }
    return { departments: [...depts].filter(Boolean), systems, lines };
  }
  function applyTemplate(file, t, { dept = null, systemId = null, addDept = false, makeScreen = null } = {}) {
    const made = { departments: [], systems: [], equipment: [] };
    const ensure2 = (d) => {
      if (isActive(file, d)) return;
      if (t.level === "show" || addDept) made.departments.push(...addDepartment(file, d));
      else throw new Error(`${getDept(d).name} is not in this show's scope. Add it first.`);
    };
    const doSystems = (tt, deptDefault) => {
      for (const s of tt.systems ?? []) {
        const d = s.dept ?? deptDefault ?? tt.dept;
        ensure2(d);
        const n = systemsOf(file, d, { archived: true }).length + 1;
        const sys = addSystem(file, d, {
          name: (s.name ?? "").replace("{n}", String(n)),
          type: s.type,
          settings: clone(s.settings ?? {}),
          outputs: clone(s.outputs ?? []),
          origin: "template"
        });
        sys.templateId = tt.id;
        if (s.screen && makeScreen) sys.links = { ...sys.links, ledWallId: makeScreen(file, sys.name) };
        made.systems.push(sys);
        if (s.items?.length) made.equipment.push(...applyItems(file, { dept: d, systemId: sys.id, items: s.items, origin: "template", templateId: tt.id }));
        if (s.settings?.chain || d === "switching" || d === "servers" || d === "rigging") {
          const calc = CALCS[d]?.(file, sys);
          if (calc?.length) applyCalculated(file, sys.id, calc, { source: "template" });
        }
      }
    };
    if (t.level === "show") {
      for (const d of t.departments ?? []) ensure2(d);
      doSystems(t);
      for (const id of t.deptTemplates ?? []) {
        const dt = getTemplate(id);
        if (dt) doSystems(dt, dt.dept);
      }
      for (const dep of t.dependencies ?? []) {
        prod(file).dependencies[dep.key] = { ...dep, dept: dep.key.split(":")[0], need: dep.key.split(":")[1], at: now(), fromTemplate: t.id };
      }
    } else if (t.level === "department" || t.level === "system") {
      doSystems(t, t.dept);
    } else if (t.level === "equipment") {
      const d = dept ?? t.dept;
      if (!d) throw new Error("Choose the department this equipment belongs to.");
      ensure2(d);
      made.equipment.push(...applyItems(file, { dept: d, systemId, items: t.items ?? [], origin: "template", templateId: t.id }));
    }
    return made;
  }
  var CALCS = {};
  function systemToTemplate(file, systemId, name) {
    const s = prod(file).systems[systemId];
    const items = equipmentForSystem(file, systemId).filter((e) => e.ownerSystem === systemId && e.origin !== "calculated").map(stripItem);
    return { level: "system", dept: s.dept, name: name || `${s.name} template`, description: `Saved from ${file.show?.name ?? "a show"}`, systems: [{ name: s.name, type: s.type, settings: clone(s.settings ?? {}), outputs: clone(s.outputs ?? []), items }] };
  }
  function deptToTemplate(file, dept, name) {
    const systems = systemsOf(file, dept).map((s) => systemToTemplate(file, s.id).systems[0]);
    return { level: "department", dept, name: name || `${getDept(dept).name} template`, description: `Saved from ${file.show?.name ?? "a show"}`, systems };
  }
  function showToTemplate(file, name) {
    const p = prod(file);
    const depts = Object.values(p.departments).filter((d) => d.status === "active").map((d) => d.id);
    const systems = Object.values(p.systems).filter((s) => !s.archived).map((s) => ({ ...systemToTemplate(file, s.id).systems[0], dept: s.dept, screen: !!s.links?.ledWallId }));
    const dependencies = Object.values(p.dependencies).map((d) => ({ key: d.key, status: d.status, provider: d.provider }));
    return { level: "show", name: name || `${file.show?.name ?? "Show"} template`, description: `Production scope saved from ${file.show?.name ?? "a show"}`, departments: depts, systems, dependencies };
  }
  function templateItemCount(t) {
    return preview(t).lines.reduce((a, l) => a + (Number(l.qty) || 0), 0);
  }

  // src/production/migrate.js
  var migrate_exports = {};
  __export(migrate_exports, {
    assignWallDevices: () => assignWallDevices,
    detectLegacy: () => detectLegacy,
    deviceOwner: () => deviceOwner,
    deviceText: () => deviceText,
    linkQuotes: () => linkQuotes,
    migrate: () => migrate,
    needsMigration: () => needsMigration,
    quoteTarget: () => quoteTarget,
    reidentify: () => reidentify,
    syncLegacy: () => syncLegacy,
    unlinkQuotes: () => unlinkQuotes,
    wallConfigured: () => wallConfigured
  });

  // src/production/quotelink.js
  function wallOfDevice(file, d) {
    if (!d || d.rack?.rackId) return null;
    const ports = file.ports ?? {};
    const walls = /* @__PURE__ */ new Set();
    for (const c of Object.values(file.cables ?? {})) {
      const m = /^led:([^:]+):/.exec(String(c.origin ?? ""));
      if (!m) continue;
      if (ports[c.source_port_id]?.deviceId === d.id || ports[c.destination_port_id]?.deviceId === d.id) walls.add(m[1]);
      if (walls.size > 1) return null;
    }
    return walls.size === 1 ? [...walls][0] : null;
  }
  function assignWallDevices(file) {
    const p = file.production;
    if (!p || !isActive(file, "screens")) return 0;
    const screens = systemsOf(file, "screens");
    const byWall = new Map(screens.filter((s) => s.links?.ledWallId).map((s) => [s.links.ledWallId, s]));
    const shared = screens.find((s) => s.type === "shared");
    let n = 0;
    for (const e of Object.values(p.equipment)) {
      if (e.ownerDept !== "screens" || !e.legacy?.deviceId || e.removed) continue;
      if (e.ownerSystem && (!shared || e.ownerSystem !== shared.id)) continue;
      const wid = wallOfDevice(file, file.devices?.[e.legacy.deviceId]);
      const sys = wid ? byWall.get(wid) : null;
      if (!sys) continue;
      e.ownerSystem = sys.id;
      n++;
    }
    if (n) log(file, "assign-wall-devices", String(n));
    return n;
  }
  var QL_SYN = { receiver: "rx", transmitter: "tx", fibre: "fiber" };
  function qlTokens(s) {
    const t = String(s ?? "").toLowerCase().replace(/[×]/g, "x").replace(/(\d)\s+ru\b/g, "$1ru").replace(/[^a-z0-9+.-]+/g, " ").split(" ").map((x2) => x2.replace(/^[.+-]+|[.+-]+$/g, "")).filter((x2) => x2.length > 1 || /\d/.test(x2));
    return new Set(t.map((x2) => QL_SYN[x2] ?? x2));
  }
  function qlScore(a, b) {
    let score = 0;
    let shared = 0;
    for (const t of a) {
      if (!b.has(t)) continue;
      shared++;
      score += /\d/.test(t) && /[a-z]/.test(t) ? 3 : 1;
    }
    return shared >= 2 ? score : 0;
  }
  function quoteDept(file, q2) {
    const rows = q2.rows ?? [];
    const title = `${q2.meta?.title ?? ""} ${q2.source?.name ?? ""}`;
    if (/rigging/i.test(title) && !/\bled\b/i.test(title)) return "rigging";
    const led = rows.filter((r) => /led/i.test(r.type ?? "")).length;
    if (led || /\bled\b|screen|video wall/i.test(title)) return "screens";
    return suggestDept(title) ?? null;
  }
  function quoteTarget(file, q2, sysName) {
    const dept = quoteDept(file, q2);
    const name = String(sysName ?? "").trim();
    const screens = isActive(file, "screens") ? systemsOf(file, "screens") : [];
    const walls = screens.filter((s) => s.type !== "shared");
    const exact = walls.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (exact) return { dept: "screens", systems: [exact], how: "name" };
    if (dept === "screens" && walls.length) {
      if (/side|i-?mag|wing/i.test(name)) {
        const side = walls.filter((s) => /i-?mag|side|wing|\bsl\b|\bsr\b|left|right/i.test(s.name));
        if (side.length) return { dept: "screens", systems: side, how: "side screens" };
      }
      const shared = screens.find((s) => s.type === "shared");
      if (shared) return { dept: "screens", systems: [shared], how: "show-level" };
      return { dept: "screens", systems: [], how: "show-level", makeShared: true };
    }
    if (dept && dept !== "screens" && isActive(file, dept)) {
      const sys = systemsOf(file, dept);
      const hit = sys.find((s) => s.name.toLowerCase() === name.toLowerCase()) ?? sys[0];
      if (hit) return { dept, systems: [hit], how: hit.name.toLowerCase() === name.toLowerCase() ? "name" : "department" };
    }
    return null;
  }
  function qlRole(r, top, dept) {
    const text = `${r.type ?? ""} ${r.category ?? ""} ${r.description ?? ""}`;
    if (r.spare) return "spare";
    if (/\bcases?\b|cadd(y|ys|ies)|doll(y|ies)|\bcart\b|\btrunk\b|slam lid|road ?case/i.test(text)) return "case";
    if (/\bcable|socapex|\bsoca\b|ethercon|feeder|camlock|jumper|breakout|power cord|\b2fer\b|coupler/i.test(text)) return "support";
    if (!top) return "accessory";
    if (dept === "screens" && /rigging|hanging|shackle|wire rope|chain|turnbuckle|clamp/i.test(text)) return "support";
    return "primary";
  }
  function linkQuotes(file, { at = now() } = {}) {
    const p = file.production;
    const quotes = Object.values(file.quoteImports ?? {}).filter((q2) => (q2.rows ?? []).length);
    const report3 = { at, quotes: quotes.length, linked: 0, added: 0, updated: 0, unmatched: 0, lines: 0 };
    if (!p || !quotes.length) return report3;
    const used = /* @__PURE__ */ new Map();
    const take = (r) => used.set(r.id, (used.get(r.id) ?? 0) + 1);
    const left = (r) => (Number(r.qty) || 0) - (used.get(r.id) ?? 0);
    const allRows = quotes.flatMap((q2) => (q2.rows ?? []).map((r) => ({ q: q2, r, tok: qlTokens(r.description) })));
    const byId = new Map(allRows.map((x2) => [x2.r.id, x2]));
    for (const e of Object.values(p.equipment)) if (e.rwRef?.rowId && byId.has(e.rwRef.rowId) && e.origin !== "quote") take(byId.get(e.rwRef.rowId).r);
    for (const e of Object.values(p.equipment)) {
      if (e.removed || e.origin === "quote" || e.rwRef?.icode || e.rwRef?.quote || !e.legacy?.deviceId) continue;
      const d = file.devices?.[e.legacy.deviceId];
      const g = file.gearProfiles?.[e.profileId] ?? {};
      const tok = qlTokens(`${g.name ?? ""} ${g.model ?? ""} ${d?.label ?? e.name ?? ""}`);
      const cands = allRows.map((x2) => ({ ...x2, s: qlScore(tok, x2.tok) })).filter((x2) => x2.s >= 4 && x2.r.role !== "container").sort((a, b) => b.s - a.s || Number(!!a.r.spare) - Number(!!b.r.spare) || a.tok.size - b.tok.size || (a.r.seq ?? 0) - (b.r.seq ?? 0));
      if (!cands.length) continue;
      const best = cands[0].s;
      const top = cands.filter((x2) => x2.s === best);
      const codes = new Set(top.filter((x2) => x2.tok.size === top[0].tok.size).map((x2) => x2.r.code || x2.r.description));
      if (codes.size > 1) continue;
      const code = top[0].r.code || top[0].r.description;
      const pick2 = cands.find((x2) => (x2.r.code || x2.r.description) === code && left(x2.r) > 0);
      if (!pick2) continue;
      take(pick2.r);
      e.rwRef = { ...pick2.r.code ? { icode: pick2.r.code } : {}, quote: pick2.q.quoteNo ?? pick2.q.id, rowId: pick2.r.id, auto: true };
      report3.linked++;
    }
    const existing = new Map(Object.values(p.equipment).filter((e) => e.quoteKey).map((e) => [e.quoteKey, e]));
    const agg = /* @__PURE__ */ new Map();
    for (const { q: q2, r } of allRows) {
      const parent = r.parentId ? byId.get(r.parentId)?.r : null;
      if (parent?.parentId) continue;
      if (parent?.role === "container") continue;
      const qty = left(r);
      report3.lines++;
      if (qty <= 0) continue;
      let T2 = quoteTarget(file, q2, r.system || r.section);
      if (T2?.makeShared) {
        const s = addSystem(file, "screens", { name: "Shared screen equipment", type: "shared", origin: "migration" });
        T2 = { ...T2, systems: [s] };
      }
      if (!T2 || !T2.systems.length) {
        report3.unmatched++;
        continue;
      }
      const role = qlRole(r, !parent, T2.dept);
      const key2 = `${q2.quoteNo ?? q2.id}|${T2.systems.map((s) => s.id).join("+")}|${r.code || r.description}|${role}`;
      const a = agg.get(key2) ?? { q: q2, T: T2, role, rows: [], qty: 0, r };
      a.rows.push(r.id);
      a.qty += qty;
      agg.set(key2, a);
    }
    for (const [key2, a] of agg) {
      const had = existing.get(key2);
      if (had) {
        if (!had.removed && had.status !== "confirmed" && !had.override && had.qty !== a.qty) {
          had.qty = a.qty;
          had.updatedAt = at;
          report3.updated++;
        }
        continue;
      }
      const [first, ...rest] = a.T.systems;
      const sec = a.r.section && a.r.section !== a.r.system ? ` \u203A ${a.r.section}` : "";
      const e = makeItem({
        name: a.r.description,
        category: a.r.category || a.r.type || "",
        role: a.role,
        qty: a.qty,
        ownerDept: a.T.dept,
        ownerSystem: first.id,
        associated: rest.map((s) => ({ dept: a.T.dept, systemId: s.id })),
        supply: "company",
        origin: "quote",
        status: "unconfirmed",
        rwRef: { ...a.r.code ? { icode: a.r.code } : {}, quote: a.q.quoteNo ?? a.q.id, rowId: a.rows[0], rows: a.rows },
        notes: `Quote ${a.q.quoteNo ?? ""} \xB7 ${a.r.system || a.r.section || ""}${sec}${rest.length ? ` \xB7 shared by ${a.T.systems.map((s) => s.name).join(" and ")}` : ""}`
      });
      e.quoteKey = key2;
      p.equipment[e.id] = e;
      report3.added++;
    }
    p.quoteLink = report3;
    log(file, "link-quotes", `${report3.linked} linked \xB7 ${report3.added} added \xB7 ${report3.unmatched} unmatched`);
    return report3;
  }
  function unlinkQuotes(file) {
    const p = file.production;
    if (!p) return { removed: 0, kept: 0, unlinked: 0 };
    const out = { removed: 0, kept: 0, unlinked: 0 };
    for (const [id, e] of Object.entries(p.equipment)) {
      if (e.origin === "quote") {
        if (e.status === "confirmed" || e.caseId) {
          out.kept++;
          continue;
        }
        delete p.equipment[id];
        for (const [k, a] of Object.entries(p.allocations ?? {})) if (a.equipmentId === id) delete p.allocations[k];
        out.removed++;
      } else if (e.rwRef?.auto && e.status !== "confirmed") {
        e.rwRef = null;
        out.unlinked++;
      }
    }
    delete p.quoteLink;
    log(file, "unlink-quotes", `${out.removed} removed \xB7 ${out.unlinked} unlinked`);
    return out;
  }

  // src/production/migrate.js
  var LEGACY_DEPT = { led: "screens", rig: "rigging", srv: "servers", server: "servers", servers: "servers", ppu: "engineering", cam: "cameras", camera: "cameras", switch: "switching", eng: "engineering", video: "engineering" };
  function needsMigration(file) {
    return !file?.production || (file.production.schemaVersion ?? 0) < SCHEMA_VERSION;
  }
  function wallConfigured(file, w) {
    if (!w) return false;
    if (w.tileProfileId) return true;
    if ((w.power?.breakouts ?? []).some((b) => b.distroPortId)) return true;
    if (Object.keys(w.data?.fibre ?? {}).length) return true;
    if (Object.values(file.cables ?? {}).some((c) => String(c.origin ?? "").startsWith(`led:${w.id}:`))) return true;
    return false;
  }
  function wallProxy(file, d) {
    if (d.profileId) return false;
    return Object.values(file.ledWalls ?? {}).some((w) => w.name === d.label);
  }
  function deviceText(file, d) {
    const p = file.gearProfiles?.[d.profileId] ?? {};
    return [p.cat, p.name, p.model, d.label, d.profileId].filter(Boolean).join(" ");
  }
  function deviceOwner(file, d) {
    const rack = d.rack?.rackId ? file.racks?.[d.rack.rackId] : null;
    const rd = rack?.rgo?.dept ? LEGACY_DEPT[rack.rgo.dept] : null;
    const p = file.gearProfiles?.[d.profileId] ?? {};
    if (rd) return rd;
    const text = deviceText(file, d);
    if (/(^|\s)HR-\d+\b/.test(d.label ?? "")) return "screens";
    if (/power|distro|pdu|\bups\b/i.test(`${p.cat ?? ""} ${d.label ?? ""}`)) return OWNER_SHARED;
    return suggestDept(text);
  }
  function equipmentFromDevice(file, d, owner) {
    const p = file.gearProfiles?.[d.profileId] ?? {};
    return makeItem({
      profileId: d.profileId || null,
      name: d.label || p.name || "Device",
      manufacturer: p.make ?? p.manufacturer ?? "",
      model: p.model ?? p.name ?? "",
      category: p.cat ?? "",
      role: "primary",
      qty: 1,
      ownerDept: owner,
      supply: "company",
      origin: "migrated",
      status: "unconfirmed",
      rwRef: p.icode ? { icode: p.icode } : null,
      legacy: { deviceId: d.id }
    });
  }
  function detectLegacy(file) {
    const walls = Object.values(file.ledWalls ?? {});
    const configured = walls.filter((w) => wallConfigured(file, w));
    const devices = Object.values(file.devices ?? {}).filter((d) => !wallProxy(file, d));
    const owners = devices.map((d) => [d, deviceOwner(file, d)]);
    const cases = file.truck?.cases ?? [];
    const caseDepts = new Set(cases.map((c) => LEGACY_DEPT[c.dept]).filter(Boolean));
    const rackDepts = new Set(Object.values(file.racks ?? {}).map((r) => LEGACY_DEPT[r.rgo?.dept]).filter(Boolean));
    const cameraPlot = Object.values(file.productionPatches ?? {}).some((pp) => (pp.plot?.pieces ?? []).some((x2) => x2.kind === "camera"));
    const depts = /* @__PURE__ */ new Set();
    if (configured.length) depts.add("screens");
    for (const [, o] of owners) if (o && o !== OWNER_SHARED) depts.add(o);
    for (const d of caseDepts) depts.add(d);
    for (const d of rackDepts) depts.add(d);
    if (cameraPlot) depts.add("cameras");
    return {
      walls: configured,
      unconfiguredWalls: walls.filter((w) => !configured.includes(w)),
      devices: owners.map(([d, o]) => ({ id: d.id, label: d.label, owner: o ?? OWNER_UNASSIGNED })),
      departments: [...depts],
      cases: cases.length,
      racks: Object.keys(file.racks ?? {}).length,
      cables: Object.keys(file.cables ?? {}).length,
      quoteLines: Object.values(file.quoteImports ?? {}).reduce((a, q2) => a + (q2.rows?.length ?? q2.lines?.length ?? 0), 0)
    };
  }
  function migrate(file, { at = now() } = {}) {
    var _a;
    if (!needsMigration(file)) return null;
    if (file.production && file.production.schemaVersion < SCHEMA_VERSION) {
      file.production = clone(file.production);
      try {
        assignWallDevices(file);
        linkQuotes(file, { at });
      } catch (e) {
        console.error("GENLOCK scope upgrade: quote and screen linking skipped", e);
      }
      file.production.schemaVersion = SCHEMA_VERSION;
      return { upgraded: true };
    }
    const det = detectLegacy(file);
    const legacyEmpty = !det.walls.length && !det.devices.length && !det.cases && !det.racks && !det.cables;
    file.production = emptyProduction(legacyEmpty ? "blank" : "migration");
    const p = file.production;
    for (const d of det.departments) {
      addDepartment(file, d);
      p.departments[d].migrated = true;
    }
    for (const w of det.walls) {
      const s = addSystem(file, "screens", { name: w.name || "Screen", type: "led-wall", links: { ledWallId: w.id }, origin: "migration" });
      const grp = Object.values(file.ledSystems ?? {}).find((g) => (g.surfaces ?? []).some((x2) => x2.wallId === w.id));
      if (grp) s.links.ledSystemId = grp.id;
    }
    const byOwner = {};
    for (const d of Object.values(file.devices ?? {})) {
      if (wallProxy(file, d)) continue;
      const owner = deviceOwner(file, d) ?? OWNER_UNASSIGNED;
      const e = equipmentFromDevice(file, d, owner === OWNER_SHARED || owner === OWNER_UNASSIGNED || isActive(file, owner) ? owner : OWNER_UNASSIGNED);
      if (owner === OWNER_SHARED) e.shared = true;
      p.equipment[e.id] = e;
      (byOwner[_a = e.ownerDept] ?? (byOwner[_a] = [])).push(e);
    }
    for (const [dept, list] of Object.entries(byOwner)) {
      if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) continue;
      let sys = dept === "screens" ? systemsOf(file, "screens").find((s) => s.type === "shared") : null;
      if (!sys) sys = addSystem(file, dept, { name: dept === "screens" ? "Shared screen equipment" : `${cap2(dept)} (from existing show)`, type: dept === "screens" ? "shared" : void 0, origin: "migration" });
      for (const e of list) e.ownerSystem = sys.id;
    }
    for (const dept of det.departments) {
      if (!systemsOf(file, dept).length && dept !== "screens") addSystem(file, dept, { name: `${cap2(dept)} (from existing show)`, origin: "migration" });
    }
    for (const r of Object.values(file.racks ?? {})) {
      const d = LEGACY_DEPT[r.rgo?.dept];
      p.rackAssignments[r.id] = { dept: d && isActive(file, d) ? d : "shared", systemId: null };
    }
    for (const c of file.truck?.cases ?? []) {
      const d = LEGACY_DEPT[c.dept];
      if (d && isActive(file, d)) p.caseAssignments[c.id] = { dept: d };
    }
    try {
      assignWallDevices(file);
      linkQuotes(file, { at });
    } catch (e) {
      console.error("GENLOCK migration: quote and screen linking skipped", e);
    }
    p.migration = {
      at,
      fromFileVersion: file.version ?? null,
      report: {
        departments: det.departments,
        screens: det.walls.map((w) => w.name),
        unconfiguredScreens: det.unconfiguredWalls.map((w) => w.name),
        equipment: Object.keys(p.equipment).length,
        unassigned: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
        shared: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_SHARED).length,
        cases: det.cases,
        racks: det.racks,
        cables: det.cables,
        quoteLines: det.quoteLines
      }
    };
    return p.migration.report;
  }
  function syncLegacy(file) {
    if (!file.production) return false;
    const p = file.production;
    const seen = /* @__PURE__ */ new Set();
    let changed = false;
    for (const e of Object.values(p.equipment)) if (e.legacy?.deviceId) seen.add(e.legacy.deviceId);
    for (const d of Object.values(file.devices ?? {})) {
      if (seen.has(d.id) || wallProxy(file, d)) continue;
      const o = deviceOwner(file, d);
      const owner = o === OWNER_SHARED ? OWNER_SHARED : o && isActive(file, o) ? o : OWNER_UNASSIGNED;
      const e = equipmentFromDevice(file, d, owner);
      e.origin = "migrated";
      e.fromTool = true;
      if (owner === OWNER_SHARED) e.shared = true;
      p.equipment[e.id] = e;
      changed = true;
    }
    for (const e of Object.values(p.equipment)) {
      if (!e.legacy?.deviceId || file.devices?.[e.legacy.deviceId]) continue;
      if (e.status === "confirmed" || e.caseId || e.rwRef?.icode) {
        if (!e.legacyGone) {
          e.legacyGone = true;
          changed = true;
        }
      } else {
        delete p.equipment[e.id];
        changed = true;
      }
    }
    for (const s of Object.values(p.systems)) {
      const gone = s.links?.ledWallId && !file.ledWalls?.[s.links.ledWallId];
      if (gone && !s.wallGone) {
        s.wallGone = true;
        changed = true;
      }
      if (!gone && s.wallGone) {
        delete s.wallGone;
        changed = true;
      }
    }
    return changed;
  }
  function reidentify(production) {
    if (!production) return production;
    const p = clone(production);
    const sysMap = {};
    const systems = {};
    for (const s of Object.values(p.systems)) {
      const id = uid();
      sysMap[s.id] = id;
      systems[id] = { ...s, id };
    }
    const eqMap = {};
    const equipment = {};
    for (const e of Object.values(p.equipment)) {
      const id = uid();
      eqMap[e.id] = id;
      equipment[id] = {
        ...e,
        id,
        ownerSystem: e.ownerSystem ? sysMap[e.ownerSystem] ?? null : null,
        associated: (e.associated ?? []).map((a) => ({ ...a, systemId: a.systemId ? sysMap[a.systemId] ?? null : null })),
        status: "unconfirmed"
      };
    }
    const allocations = {};
    for (const a of Object.values(p.allocations)) {
      const id = uid();
      allocations[id] = { ...a, id, equipmentId: eqMap[a.equipmentId], systemId: a.systemId ? sysMap[a.systemId] ?? null : null };
    }
    const ep = (x2) => x2 && !x2.external ? { ...x2, systemId: x2.systemId ? sysMap[x2.systemId] ?? null : null, equipmentId: x2.equipmentId ? eqMap[x2.equipmentId] ?? null : null } : x2;
    const connections = {};
    for (const c of Object.values(p.connections)) {
      const id = uid();
      connections[id] = { ...c, id, from: ep(c.from), to: ep(c.to) };
    }
    for (const r of Object.values(p.rackAssignments)) if (r.systemId) r.systemId = sysMap[r.systemId] ?? null;
    return { ...p, systems, equipment, allocations, connections, origin: "copy", copiedAt: now(), log: [] };
  }
  function cap2(s) {
    return { screens: "Screens", rigging: "Rigging", cameras: "Cameras", switching: "Switching", engineering: "Engineering", servers: "Servers", additional: "Additional equipment" }[s] ?? s;
  }

  // src/production/exports.js
  var exports_exports = {};
  __export(exports_exports, {
    consolidatedCsv: () => consolidatedCsv,
    equipmentCsv: () => equipmentCsv,
    pullCsv: () => pullCsv,
    reportText: () => reportText,
    scopeReport: () => scopeReport
  });
  var SUP = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));
  function csv(rows) {
    return rows.map((r) => r.map((c) => {
      const s = c === null || c === void 0 ? "" : String(c);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(",")).join("\n") + "\n";
  }
  var deptName = (id) => id === "shared" ? "Shared resources" : id === "unassigned" ? "Unassigned" : getDept(id)?.name ?? id;
  function equipmentCsv(file) {
    const rows = [["Department", "System", "Item", "Manufacturer", "Model", "Category", "Role", "Qty", "Calculated qty", "Supply", "Origin", "Status", "iCode", "Case", "Also used by", "Notes"]];
    const sysName = (id) => file.production?.systems?.[id]?.name ?? "";
    for (const e of Object.values(file.production?.equipment ?? {})) {
      if (!counts(file, e)) continue;
      rows.push([
        deptName(e.ownerDept),
        sysName(e.ownerSystem),
        e.name,
        e.manufacturer,
        e.model,
        e.category,
        e.role,
        qtyOf(e),
        e.calcKey ? e.calcQty : "",
        SUP[e.supply] ?? e.supply,
        ORIGINS[e.origin] ?? e.origin,
        e.status,
        e.rwRef?.icode ?? "",
        e.caseId ?? "",
        (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).map((a) => deptName(a.dept) + (a.systemId ? ` / ${sysName(a.systemId)}` : "")).join("; "),
        e.notes
      ]);
    }
    return csv(rows);
  }
  function consolidatedCsv(file) {
    const rows = [["Item", "Manufacturer", "Model", "Category", "Total required", "Company pull", "External / other", "Departments", "iCodes"]];
    for (const r of consolidated(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.total, r.pull, r.total - r.pull, r.depts.map(deptName).join("; "), r.icodes.join(" ")]);
    return csv(rows);
  }
  function pullCsv(file) {
    const rows = [["Item", "Manufacturer", "Model", "Category", "Pull qty", "iCodes"]];
    for (const r of pullList(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.qty, r.icodes.join(" ")]);
    return csv(rows);
  }
  function scopeReport(file, opts) {
    const R3 = readiness(file, opts);
    return {
      show: { ...file.show },
      readiness: { pct: R3.pct, done: R3.done, total: R3.total, empty: R3.empty },
      departments: activeDepts(file).map((id) => ({
        id,
        name: getDept(id).name,
        sections: getDept(id).reportSections,
        readiness: R3.depts[id],
        systems: systemsOf(file, id).map((s) => ({ name: s.name, type: s.type, equipment: equipmentForSystem(file, s.id).map((e) => ({ name: e.name, qty: qtyOf(e), supply: e.supply, origin: e.origin })) })),
        equipmentLines: equipmentForDept(file, id).length
      })),
      consolidated: consolidated(file),
      pull: pullList(file)
    };
  }
  function reportText(file, opts) {
    const r = scopeReport(file, opts);
    const L = [`${r.show.name ?? "Show"} \xB7 production scope report`, `Readiness ${r.readiness.pct}% (${r.readiness.done}/${r.readiness.total})`, ""];
    if (!r.departments.length) L.push("No production departments in scope.");
    for (const d of r.departments) {
      L.push(`== ${d.name} \xB7 ${d.readiness?.pct ?? 0}% ==`);
      for (const s of d.systems) {
        L.push(`  ${s.name}`);
        for (const e of s.equipment) L.push(`    ${e.qty} \xD7 ${e.name} \xB7 ${SUP[e.supply] ?? e.supply}`);
      }
    }
    L.push("", "== Company pull ==");
    for (const p of r.pull) L.push(`  ${p.qty} \xD7 ${p.name}`);
    return L.join("\n") + "\n";
  }

  // src/production/eng/index.js
  var eng_exports = {};
  __export(eng_exports, {
    addto: () => addto_exports,
    autopatch: () => autopatch_exports,
    cablephys: () => cablephys_exports,
    cases: () => cases_exports,
    crew: () => crew_exports,
    demo: () => demo_exports,
    docs: () => docs_exports,
    exports: () => exports_exports2,
    files: () => files_exports,
    flow: () => flow_exports,
    ids: () => ids_exports,
    labels: () => labels_exports,
    looms: () => looms_exports,
    migrate: () => migrate_exports2,
    model: () => model_exports2,
    patch: () => patch_exports,
    pdf: () => pdf_exports,
    ports: () => ports_exports,
    qr: () => qr_exports,
    rackpower: () => rackpower_exports,
    racks: () => racks_exports,
    ready: () => ready_exports,
    repair: () => repair_exports,
    revisions: () => revisions_exports,
    trace: () => trace_exports,
    validate: () => validate_exports,
    venueroute: () => venueroute_exports,
    wiring: () => wiring_exports
  });

  // src/production/eng/model.js
  var model_exports2 = {};
  __export(model_exports2, {
    DEFAULT_NAMING: () => DEFAULT_NAMING,
    ENG_SCHEMA: () => ENG_SCHEMA,
    FT_PER_M: () => FT_PER_M,
    cableIndex: () => cableIndex,
    cableKind: () => cableKind,
    clone: () => clone2,
    deviceOfPort: () => deviceOfPort,
    emptyEngineering: () => emptyEngineering,
    eng: () => eng,
    ftToM: () => ftToM,
    log: () => log2,
    mToFt: () => mToFt,
    now: () => now2,
    portLocation: () => portLocation,
    portName: () => portName,
    portsOf: () => portsOf,
    profileOf: () => profileOf,
    rackCode: () => rackCode,
    rackOfDevice: () => rackOfDevice,
    uid: () => uid2,
    vals: () => vals
  });
  var ENG_SCHEMA = 1;
  function uid2() {
    const c = globalThis.crypto;
    if (c?.randomUUID) return c.randomUUID();
    return "e-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  var now2 = () => (/* @__PURE__ */ new Date()).toISOString();
  var clone2 = (x2) => x2 === void 0 ? void 0 : JSON.parse(JSON.stringify(x2));
  var DEFAULT_NAMING = {
    rack: { pattern: "R{n:2}", start: 1 },
    panel: { pattern: "{rack}-PP{n:2}", start: 1 },
    internal: { pattern: "{rack}-I-{n:3}", start: 1 },
    external: { pattern: "C-{n:3}", start: 101 },
    loom: { pattern: "L-{n:3}", start: 1 },
    loomMember: { pattern: "{loom}-{n:2}", start: 1 },
    case: { pattern: "CASE-{n:3}", start: 1 },
    signal: { pattern: "SIG-{n:3}", start: 1 }
  };
  function emptyEngineering() {
    return {
      schemaVersion: ENG_SCHEMA,
      naming: clone2(DEFAULT_NAMING),
      signals: {},
      // logical signals: { id, code, name, type, notes }
      revisions: [],
      // issued, frozen; never edited
      verifications: [],
      // { id, at, by, target:{kind,id}, result, note, revisionNo }
      fieldChanges: [],
      // crew-reported changes awaiting engineering review
      layouts: {},
      // saved diagram layouts { [name]: { nodes: { id: {x,y} } } }
      log: []
    };
  }
  function eng(file) {
    if (!file.engineering || typeof file.engineering !== "object") file.engineering = emptyEngineering();
    const e = file.engineering;
    const base = emptyEngineering();
    for (const k of Object.keys(base)) if (e[k] === void 0) e[k] = base[k];
    for (const k of Object.keys(DEFAULT_NAMING)) if (!e.naming[k]) e.naming[k] = clone2(DEFAULT_NAMING[k]);
    return e;
  }
  function log2(file, action, detail) {
    const e = eng(file);
    e.log.push({ at: now2(), action, detail });
    if (e.log.length > 300) e.log.splice(0, e.log.length - 300);
  }
  var vals = (o) => Object.values(o ?? {});
  var profileOf = (file, dev) => dev ? file.gearProfiles?.[dev.profileId] ?? null : null;
  var portsOf = (file, devId) => vals(file.ports).filter((p) => p.deviceId === devId);
  var deviceOfPort = (file, portId) => file.devices?.[file.ports?.[portId]?.deviceId] ?? null;
  var rackOfDevice = (file, dev) => dev?.rack?.rackId ? file.racks?.[dev.rack.rackId] ?? null : null;
  function cableIndex(file) {
    const m = /* @__PURE__ */ new Map();
    for (const c of vals(file.cables)) {
      for (const p of [c.source_port_id, c.destination_port_id]) {
        if (!p) continue;
        if (!m.has(p)) m.set(p, []);
        m.get(p).push(c);
      }
    }
    return m;
  }
  function rackCode(rack) {
    if (!rack) return "";
    if (rack.code) return rack.code;
    const m = /^\s*([A-Z]{1,3}-?\d{1,3})\b/.exec(rack.name ?? "");
    return m ? m[1] : rack.name ?? "";
  }
  function portName(file, portId) {
    const p = file.ports?.[portId];
    if (!p) return "(missing port)";
    const d = file.devices?.[p.deviceId];
    return `${d?.label ?? "(missing device)"} \xB7 ${p.label}`;
  }
  function portLocation(file, portId) {
    const p = file.ports?.[portId];
    if (!p) return "(missing port)";
    const d = file.devices?.[p.deviceId];
    const r = rackOfDevice(file, d);
    const panel = d?.eng?.panelId ? file.patchPanels?.[d.eng.panelId] : null;
    const devName = panel?.code ? panel.code.replace(/^.*-(PP\d+)$/, "$1") : d?.label ?? "?";
    return [r ? rackCode(r) : null, devName, p.label].filter(Boolean).join(" / ");
  }
  function cableKind(file, c) {
    const a = deviceOfPort(file, c.source_port_id);
    const b = deviceOfPort(file, c.destination_port_id);
    const ra = a?.rack?.rackId;
    const rb = b?.rack?.rackId;
    if (ra && rb && ra === rb) return { kind: "internal", rackId: ra };
    return { kind: "external", rackId: null };
  }
  var FT_PER_M = 3.28084;
  var ftToM = (ft) => ft == null ? null : Math.round(ft / FT_PER_M * 100) / 100;
  var mToFt = (m) => m == null ? null : Math.round(m * FT_PER_M * 100) / 100;

  // src/production/eng/ids.js
  var ids_exports = {};
  __export(ids_exports, {
    format: () => format,
    nextCode: () => nextCode,
    setNaming: () => setNaming,
    usedCodes: () => usedCodes
  });
  function format(pattern, n, ctx2 = {}) {
    return pattern.replace(/\{n(?::(\d+))?\}/g, (_, w) => String(n).padStart(Number(w || 1), "0")).replace(/\{(\w+)\}/g, (_, k) => (ctx2[k] ?? "").toString());
  }
  function matcher(pattern, ctx2) {
    const esc = (s) => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
    let rx = "";
    let i = 0;
    const re = /\{(\w+)(?::\d+)?\}/g;
    let m;
    while (m = re.exec(pattern)) {
      rx += esc(pattern.slice(i, m.index));
      rx += m[1] === "n" ? "(\\d+)" : esc(String(ctx2[m[1]] ?? ""));
      i = m.index + m[0].length;
    }
    rx += esc(pattern.slice(i));
    return new RegExp("^" + rx + "$");
  }
  function usedCodes(file, kind) {
    switch (kind) {
      case "rack":
        return vals(file.racks).map((r) => r.code ?? rackCode(r));
      case "panel":
        return vals(file.patchPanels).map((p) => p.code);
      case "internal":
      case "external":
        return vals(file.cables).map((c) => c.cable_tag);
      case "loom":
        return vals(file.looms).map((l) => l.code);
      case "loomMember":
        return vals(file.looms).flatMap((l) => vals(l.members).map((m) => m.code));
      case "case":
        return (file.truck?.cases ?? []).map((c) => c.code ?? c.label);
      case "signal":
        return vals(file.engineering?.signals).map((s) => s.code);
      default:
        return [];
    }
  }
  function nextCode(file, kind, ctx2 = {}) {
    const rule = eng(file).naming[kind];
    if (!rule) throw new Error(`No naming rule for ${kind}`);
    const rx = matcher(rule.pattern, ctx2);
    const used = new Set(usedCodes(file, kind).filter(Boolean));
    let max = rule.start - 1;
    for (const c of used) {
      const m = rx.exec(c);
      if (m) max = Math.max(max, Number(m[1]));
    }
    let n = max + 1;
    let code = format(rule.pattern, n, ctx2);
    while (used.has(code)) code = format(rule.pattern, ++n, ctx2);
    return code;
  }
  function setNaming(file, kind, pattern, start) {
    const e = eng(file);
    if (!/\{n(?::\d+)?\}/.test(pattern)) return "A naming pattern needs a counter, for example {n:3}.";
    e.naming[kind] = { pattern, start: Number.isFinite(+start) ? +start : e.naming[kind]?.start ?? 1 };
    return null;
  }

  // src/production/eng/ports.js
  var ports_exports = {};
  __export(ports_exports, {
    CONNECTORS: () => CONNECTORS,
    SIGNALS: () => SIGNALS,
    SIGNAL_BY_ID: () => SIGNAL_BY_ID,
    addPort: () => addPort,
    countDevicesWithoutPorts: () => countDevicesWithoutPorts,
    ensureDevicePorts: () => ensureDevicePorts,
    inferSignal: () => inferSignal,
    layerToSignal: () => layerToSignal,
    mates: () => mates,
    normConnector: () => normConnector,
    parsePortSpec: () => parsePortSpec,
    portSignal: () => portSignal,
    profilePorts: () => profilePorts,
    signalToLayer: () => signalToLayer
  });
  var SIGNALS = [
    { id: "SDI", name: "SDI", color: "#38BDF8", dash: "" },
    { id: "HDMI", name: "HDMI", color: "#A78BFA", dash: "6 3" },
    { id: "DP", name: "DisplayPort", color: "#C084FC", dash: "2 3" },
    { id: "FIBER", name: "Fiber", color: "#FBBF24", dash: "10 4" },
    { id: "NETWORK", name: "Network", color: "#4ADE80", dash: "" },
    { id: "REF", name: "Reference", color: "#F472B6", dash: "4 2 1 2" },
    { id: "GENLOCK", name: "Genlock", color: "#FB7185", dash: "4 2 1 2" },
    { id: "TC", name: "Timecode", color: "#E879F9", dash: "1 3" },
    { id: "AUDIO", name: "Audio", color: "#A47BFF", dash: "8 2 2 2" },
    { id: "INTERCOM", name: "Intercom", color: "#FCA5A5", dash: "8 2 2 2 2 2" },
    { id: "CONTROL", name: "Control", color: "#94A3B8", dash: "3 3" },
    { id: "POWER", name: "Power", color: "#F5D547", dash: "12 3" },
    { id: "LEDDATA", name: "LED data", color: "#FF8A3D", dash: "" },
    { id: "USB", name: "USB", color: "#67E8F9", dash: "2 2" },
    { id: "SPARE", name: "Spare", color: "#5E6876", dash: "2 4" },
    { id: "UNASSIGNED", name: "Unassigned", color: "#7E8896", dash: "1 4" }
  ];
  var SIGNAL_BY_ID = Object.fromEntries(SIGNALS.map((s) => [s.id, s]));
  var LAYER_MAP = { VIDEO: "SDI", NETWORK_TRUNK: "LEDDATA", NETWORK: "NETWORK", POWER: "POWER", AUDIO: "AUDIO", CONTROL: "CONTROL", FIBER: "FIBER", REF: "REF", SYNC: "REF", TIMECODE: "TC", COMMS: "INTERCOM" };
  var layerToSignal = (layer) => LAYER_MAP[String(layer ?? "").toUpperCase()] ?? (SIGNAL_BY_ID[layer] ? layer : "UNASSIGNED");
  var SIGNAL_TO_LAYER = { SDI: "VIDEO", HDMI: "VIDEO", DP: "VIDEO", LEDDATA: "NETWORK_TRUNK", NETWORK: "NETWORK", POWER: "POWER", AUDIO: "AUDIO", CONTROL: "CONTROL", FIBER: "FIBER", REF: "REF", GENLOCK: "REF", TC: "TIMECODE", INTERCOM: "COMMS", USB: "CONTROL", SPARE: "VIDEO", UNASSIGNED: "VIDEO" };
  var signalToLayer = (s) => SIGNAL_TO_LAYER[s] ?? "VIDEO";
  var CONNECTORS = [
    ["BNC", "BNC"],
    ["HD-BNC", "HD-BNC"],
    ["Mini BNC", "Mini BNC"],
    ["XLR 3", "XLR 3-pin"],
    ["XLR 5", "XLR 5-pin"],
    ["RJ45", "RJ45"],
    ["etherCON", "etherCON"],
    ["opticalCON DUO", "opticalCON DUO"],
    ["opticalCON QUAD", "opticalCON QUAD"],
    ["LC", "LC"],
    ["SC", "SC"],
    ["ST", "ST"],
    ["MPO", "MPO"],
    ["SMPTE 311", "SMPTE 311 hybrid fiber"],
    ["HDMI", "HDMI"],
    ["DisplayPort", "DisplayPort"],
    ["USB", "USB"],
    ["D-sub", "D-sub"],
    ["Multipin", "Multipin"],
    ["powerCON TRUE1", "powerCON TRUE1"],
    ["powerCON", "powerCON"],
    ["Socapex", "Socapex"],
    ["IEC C13", "IEC C13"],
    ["IEC C14", "IEC C14"],
    ["Edison", "Edison"],
    ["Camlock", "Camlock"],
    ["Custom", "Custom"]
  ].map(([id, name]) => ({ id, name }));
  var MATE = [
    ["BNC"],
    ["HD-BNC"],
    ["Mini BNC"],
    ["XLR 3"],
    ["XLR 5"],
    ["RJ45", "etherCON"],
    ["opticalCON DUO"],
    ["opticalCON QUAD"],
    ["LC"],
    ["SC"],
    ["ST"],
    ["MPO"],
    ["SMPTE 311"],
    ["HDMI"],
    ["DisplayPort"],
    ["USB"],
    ["D-sub"],
    ["Multipin"],
    ["powerCON TRUE1"],
    ["powerCON"],
    ["Socapex"],
    ["IEC C13", "IEC C14"],
    ["Edison"],
    ["Camlock"]
  ];
  function normConnector(s) {
    const t = String(s ?? "").trim();
    if (!t) return "";
    const low2 = t.toLowerCase();
    for (const c of CONNECTORS) if (c.id.toLowerCase() === low2) return c.id;
    if (/hd-?bnc/.test(low2)) return "HD-BNC";
    if (/mini.?bnc|din 1\.0\/2\.3|1\.0\/2\.3/.test(low2)) return "Mini BNC";
    if (/\bbnc\b/.test(low2)) return "BNC";
    if (/ethercon/.test(low2)) return "etherCON";
    if (/rj-?45/.test(low2)) return "RJ45";
    if (/opticalcon.*quad/.test(low2)) return "opticalCON QUAD";
    if (/opticalcon/.test(low2)) return "opticalCON DUO";
    if (/smpte|lemo|311m/.test(low2)) return "SMPTE 311";
    if (/\bmpo\b|mtp/.test(low2)) return "MPO";
    if (/\blc\b/.test(low2)) return "LC";
    if (/\bsc\b/.test(low2)) return "SC";
    if (/\bst\b/.test(low2)) return "ST";
    if (/xlr ?5|xlr5|5-pin/.test(low2)) return "XLR 5";
    if (/xlr/.test(low2)) return "XLR 3";
    if (/hdmi/.test(low2)) return "HDMI";
    if (/displayport|\bdp\b/.test(low2)) return "DisplayPort";
    if (/usb/.test(low2)) return "USB";
    if (/d-?sub|db-?9|db-?25|de-?15/.test(low2)) return "D-sub";
    if (/true1/.test(low2)) return "powerCON TRUE1";
    if (/powercon/.test(low2)) return "powerCON";
    if (/soca/.test(low2)) return "Socapex";
    if (/c13/.test(low2)) return "IEC C13";
    if (/c14|iec/.test(low2)) return "IEC C14";
    if (/edison|nema/.test(low2)) return "Edison";
    if (/camlock/.test(low2)) return "Camlock";
    return t;
  }
  function mates(a, b) {
    const x2 = normConnector(a);
    const y = normConnector(b);
    if (!x2 || !y) return null;
    if (x2 === y) return true;
    const g = MATE.find((m) => m.includes(x2));
    if (!g) return null;
    return g.includes(y);
  }
  function inferSignal(label2, connector) {
    const t = `${label2 ?? ""} ${connector ?? ""}`.toLowerCase();
    if (/genlock|tri-?level|black ?burst|\bref\b|reference|sync/.test(t)) return /genlock/.test(t) ? "GENLOCK" : "REF";
    if (/timecode|\bltc\b|\btc\b/.test(t)) return "TC";
    if (/sdi|\bbnc\b/.test(t)) return "SDI";
    if (/hdmi/.test(t)) return "HDMI";
    if (/displayport|\bdp\b/.test(t)) return "DP";
    if (/power|soca|true1|powercon|iec|edison|camlock|\bac\b|psu/.test(t)) return "POWER";
    if (/fiber|fibre|opticalcon|\blc\b|\bsc\b|\bst\b|mpo|sfp|smpte/.test(t)) return "FIBER";
    if (/intercom|comms|partyline|clear-?com/.test(t)) return "INTERCOM";
    if (/audio|aes|madi|dante|xlr 3|mic/.test(t)) return "AUDIO";
    if (/dmx|gpi|gpio|rs-?422|rs-?232|tally|control|serial/.test(t)) return "CONTROL";
    if (/usb/.test(t)) return "USB";
    if (/ethercon|rj45|mgmt|lan|nic|ethernet|network|\bport [a-d]\b/.test(t)) return "NETWORK";
    return "UNASSIGNED";
  }
  function parsePortSpec(spec) {
    const s = String(spec ?? "");
    const [labelRaw, connRaw] = s.split(/\s+·\s+/);
    const label2 = (labelRaw ?? s).trim();
    const connector = normConnector(connRaw ?? "");
    return { label: label2, connector, signal: inferSignal(label2, connector) };
  }
  function profilePorts(profile) {
    const p = profile?.ports;
    if (!p) return [];
    const out = [];
    for (const [key2, dir] of [["ins", "in"], ["outs", "out"], ["net", "bidi"]]) for (const s of p[key2] ?? []) out.push({ ...parsePortSpec(s), dir });
    return out;
  }
  function ensureDevicePorts(file, deviceId) {
    const dev = file.devices?.[deviceId];
    if (!dev) return [];
    const have = portsOf(file, deviceId);
    if (have.length) return [];
    const added = [];
    for (const spec of profilePorts(file.gearProfiles?.[dev.profileId])) {
      const id = uid2();
      file.ports[id] = { id, deviceId, label: spec.label, dir: spec.dir, connector: spec.connector || "Custom", ...spec.signal !== "UNASSIGNED" ? { signal: spec.signal } : {} };
      added.push(id);
    }
    return added;
  }
  var portSignal = (port) => port?.signal ?? inferSignal(port?.label, port?.connector);
  function addPort(file, deviceId, { label: label2, dir = "bidi", connector = "Custom", signal = null }) {
    if (!file.devices?.[deviceId]) return { error: "That device is no longer in the show." };
    if (!label2?.trim()) return { error: "A port needs a label." };
    if (portsOf(file, deviceId).some((p) => p.label === label2.trim())) return { error: `${label2} already exists on this device.` };
    const id = uid2();
    file.ports[id] = { id, deviceId, label: label2.trim(), dir, connector: normConnector(connector) || "Custom", ...signal ? { signal } : {} };
    return { id };
  }
  function countDevicesWithoutPorts(file) {
    const withPorts = new Set(vals(file.ports).map((p) => p.deviceId));
    return vals(file.devices).filter((d) => !withPorts.has(d.id));
  }

  // src/production/eng/wiring.js
  var wiring_exports = {};
  __export(wiring_exports, {
    ISSUE_TYPES: () => ISSUE_TYPES,
    WORKFLOW: () => WORKFLOW,
    cablesForRack: () => cablesForRack,
    checkConnection: () => checkConnection,
    connect: () => connect,
    currentRevisionNo: () => currentRevisionNo,
    deleteImpact: () => deleteImpact,
    describe: () => describe,
    effectiveCase: () => effectiveCase,
    isFault: () => isFault,
    lengthFt: () => lengthFt,
    rackOfDevice: () => rackOfDevice,
    removeConnection: () => removeConnection2,
    reportField: () => reportField,
    resolveField: () => resolveField,
    setWorkflow: () => setWorkflow,
    updateConnection: () => updateConnection,
    verify: () => verify,
    workflowState: () => workflowState
  });
  var WORKFLOW = ["PLANNED", "ASSIGNED", "PACKED", "PULLED", "PATCHED", "TESTED", "VERIFIED", "STRUCK", "RETURNED"];
  var LEGACY_STATUS = { PLANNED: "PLANNED", ASSIGNED: "PLANNED", PACKED: "PACKED", PULLED: "PULLED", PATCHED: "PATCHED", TESTED: "TESTED", VERIFIED: "TESTED", STRUCK: "TESTED", RETURNED: "PLANNED" };
  var ISSUE_TYPES = ["Missing cable", "Incorrect length", "Damaged cable", "Incorrect connector", "Incorrect patch", "Failed test", "Changed equipment position", "Replacement required"];
  function workflowState(c) {
    if (c?.workflow?.state) return c.workflow.state;
    const s = c?.deployment_status;
    return WORKFLOW.includes(s) ? s : "PLANNED";
  }
  var isFault = (c) => c?.deployment_status === "FAULT";
  function lengthFt(c) {
    return Number.isFinite(c?.length_feet) && c.length_feet > 0 ? c.length_feet : null;
  }
  function describe(file, c) {
    const a = deviceOfPort(file, c.source_port_id);
    const b = deviceOfPort(file, c.destination_port_id);
    const k = cableKind(file, c);
    const pa = file.ports?.[c.source_port_id];
    const pb = file.ports?.[c.destination_port_id];
    const signal = c.signal_type ?? (pa ? portSignal(pa) : null) ?? layerToSignal(c.signal_layer);
    return {
      id: c.id,
      code: c.cable_tag,
      kind: k.kind,
      rackId: k.rackId,
      rack: k.rackId ? rackCode(file.racks[k.rackId]) : "",
      from: portName(file, c.source_port_id),
      to: portName(file, c.destination_port_id),
      fromDevice: a,
      toDevice: b,
      fromPort: pa,
      toPort: pb,
      signalName: c.signal_name ?? "",
      signal: signal === "UNASSIGNED" ? layerToSignal(c.signal_layer) : signal,
      connA: c.conn_a ?? pa?.connector ?? "",
      connB: c.conn_b ?? pb?.connector ?? "",
      spec: c.cable_type_model ?? "",
      ft: lengthFt(c),
      m: ftToM(lengthFt(c)),
      color: c.cable_color_hex ?? "",
      label: c.label_text ?? "",
      state: workflowState(c),
      fault: isFault(c),
      verify: c.verification?.status ?? "unverified",
      revision: c.rev ?? 0,
      loom: c.loom ?? "",
      loomId: c.loomId ?? null,
      caseId: c.case_id ?? null,
      route: c.route_id ?? null,
      notes: c.notes ?? ""
    };
  }
  function checkConnection(file, fromPortId, toPortId, { ignoreCableId = null } = {}) {
    const errs = [];
    const warns = [];
    const pa = file.ports?.[fromPortId];
    const pb = file.ports?.[toPortId];
    if (!pa) errs.push("Pick a source port.");
    if (!pb) errs.push("Pick a destination port.");
    if (errs.length) return { errs, warns };
    if (fromPortId === toPortId) errs.push("A cable needs two different ports.");
    const idx = cableIndex(file);
    for (const p of [pa, pb]) {
      const busy = (idx.get(p.id) ?? []).filter((c) => c.id !== ignoreCableId);
      if (busy.length) errs.push(`${portName(file, p.id)} is already used by ${busy.map((c) => c.cable_tag).join(", ")}.`);
    }
    if (pa.dir === "in" && pb.dir === "in") errs.push("Both ends are inputs.");
    if (pa.dir === "out" && pb.dir === "out") errs.push("Both ends are outputs.");
    const m = mates(pa.connector, pb.connector);
    if (m === false) warns.push(`Connectors differ (${pa.connector} \u2192 ${pb.connector}). Use a hybrid cable or add an adapter.`);
    const sa = portSignal(pa);
    const sb = portSignal(pb);
    if (sa !== "UNASSIGNED" && sb !== "UNASSIGNED" && sa !== sb) warns.push(`Signal types differ (${SIGNAL_BY_ID[sa]?.name ?? sa} \u2192 ${SIGNAL_BY_ID[sb]?.name ?? sb}). A converter may be needed.`);
    return { errs, warns };
  }
  function connect(file, fields) {
    let { from, to } = fields;
    const chk = checkConnection(file, from, to);
    if (chk.errs.length) return { error: chk.errs.join(" "), warns: chk.warns };
    if (file.ports[from].dir === "in" && file.ports[to].dir !== "in") [from, to] = [to, from];
    const k = cableKind(file, { source_port_id: from, destination_port_id: to });
    const ctx2 = k.kind === "internal" ? { rack: rackCode(file.racks[k.rackId]) } : {};
    let code = fields.code?.trim();
    if (code && vals(file.cables).some((c) => c.cable_tag === code)) return { error: `Cable ID ${code} is already used.` };
    if (!code) code = nextCode(file, k.kind, ctx2);
    const ft = fields.lengthFt != null && fields.lengthFt !== "" ? +fields.lengthFt : fields.lengthM != null && fields.lengthM !== "" ? mToFt(+fields.lengthM) : null;
    const sig = fields.signalType ?? (portSignal(file.ports[from]) !== "UNASSIGNED" ? portSignal(file.ports[from]) : portSignal(file.ports[to]));
    const id = uid2();
    const t = now2().replace("T", " ").slice(0, 16);
    file.cables[id] = {
      id,
      cable_tag: code,
      cable_type_model: fields.spec ?? "",
      length_feet: ft,
      cable_color_hex: fields.color ?? "#FFFFFF",
      source_port_id: from,
      destination_port_id: to,
      signal_layer: signalToLayer(sig),
      deployment_status: "PLANNED",
      created_at: t,
      updated_at: t,
      ...fields.notes ? { notes: fields.notes } : {},
      ...fields.signalName ? { signal_name: fields.signalName } : {},
      ...sig && sig !== "UNASSIGNED" ? { signal_type: sig } : {},
      ...fields.routeId ? { route_id: fields.routeId } : {},
      ...fields.lengthFt == null && fields.lengthM == null ? {} : { length_est: false },
      origin: fields.origin ?? "eng:connect",
      rev: currentRevisionNo(file)
    };
    log2(file, "connect", `${code} ${portName(file, from)} \u2192 ${portName(file, to)}`);
    return { id, code, warns: chk.warns };
  }
  function currentRevisionNo(file) {
    const r = file.engineering?.revisions ?? [];
    return r.length ? r[r.length - 1].no : 0;
  }
  function updateConnection(file, id, patch) {
    const c = file.cables?.[id];
    if (!c) return { error: "That cable no longer exists." };
    const from = patch.from ?? c.source_port_id;
    const to = patch.to ?? c.destination_port_id;
    if (from !== c.source_port_id || to !== c.destination_port_id) {
      const chk = checkConnection(file, from, to, { ignoreCableId: id });
      if (chk.errs.length) return { error: chk.errs.join(" ") };
    }
    if (patch.code && patch.code !== c.cable_tag && vals(file.cables).some((x2) => x2.cable_tag === patch.code)) return { error: `Cable ID ${patch.code} is already used.` };
    const before = JSON.stringify([c.source_port_id, c.destination_port_id, c.length_feet, c.cable_type_model, c.signal_name]);
    c.source_port_id = from;
    c.destination_port_id = to;
    if (patch.code) c.cable_tag = patch.code.trim();
    if (patch.spec !== void 0) c.cable_type_model = patch.spec;
    if (patch.lengthFt !== void 0) c.length_feet = patch.lengthFt === "" || patch.lengthFt == null ? null : +patch.lengthFt;
    if (patch.lengthM !== void 0) c.length_feet = patch.lengthM === "" || patch.lengthM == null ? null : mToFt(+patch.lengthM);
    if (patch.signalName !== void 0) patch.signalName ? c.signal_name = patch.signalName : delete c.signal_name;
    if (patch.signalType !== void 0) {
      c.signal_type = patch.signalType;
      c.signal_layer = signalToLayer(patch.signalType);
    }
    for (const [k, f] of [["color", "cable_color_hex"], ["notes", "notes"], ["connA", "conn_a"], ["connB", "conn_b"], ["label", "label_text"], ["routeId", "route_id"]]) if (patch[k] !== void 0) c[f] = patch[k];
    const after = JSON.stringify([c.source_port_id, c.destination_port_id, c.length_feet, c.cable_type_model, c.signal_name]);
    if (before !== after) {
      c.updated_at = now2().replace("T", " ").slice(0, 16);
      c.rev = currentRevisionNo(file) + (issuedTouches(file, id) ? 1 : 0);
      if (c.verification?.status === "verified") c.verification = { ...c.verification, status: "changed", changedAt: now2() };
    }
    log2(file, "update", c.cable_tag);
    return { id };
  }
  function issuedTouches(file, id) {
    return (file.engineering?.revisions ?? []).some((r) => r.snapshot?.cables?.[id]);
  }
  function deleteImpact(file, id) {
    const c = file.cables?.[id];
    if (!c) return null;
    const looms = vals(file.looms).filter((l) => vals(l.members).some((m) => m.ref?.kind === "cable" && m.ref.id === id));
    const kase = c.case_id ? (file.truck?.cases ?? []).find((k) => k.id === c.case_id) : null;
    const revisions = (file.engineering?.revisions ?? []).filter((r) => r.snapshot?.cables?.[id]).map((r) => r.no);
    const verified = c.verification?.status === "verified";
    const deployed = !["PLANNED", "ASSIGNED"].includes(workflowState(c));
    const route = c.route_id ?? null;
    const lines = [];
    if (looms.length) lines.push(`Member of loom ${looms.map((l) => l.code).join(", ")}`);
    if (kase) lines.push(`Packed in ${kase.label ?? kase.name}`);
    if (revisions.length) lines.push(`Issued in revision ${revisions.join(", ")} (the issued revision keeps it)`);
    if (verified) lines.push("Has a verification record");
    if (deployed) lines.push(`Crew status is ${workflowState(c)}`);
    if (route) lines.push("Assigned to a venue cable route");
    return { cable: c, looms, kase, revisions, verified, deployed, route, lines };
  }
  function removeConnection2(file, id, { confirm = false } = {}) {
    const imp = deleteImpact(file, id);
    if (!imp) return { error: "That cable no longer exists." };
    if (imp.lines.length && !confirm) return { needsConfirm: true, impact: imp };
    for (const l of imp.looms) for (const [mid, m] of Object.entries(l.members)) if (m.ref?.kind === "cable" && m.ref.id === id) delete l.members[mid];
    delete file.cables[id];
    log2(file, "remove", imp.cable.cable_tag);
    return { ok: true, impact: imp };
  }
  function setWorkflow(file, id, state2, { by = "", note = "" } = {}) {
    const c = file.cables?.[id];
    if (!c) return { error: "That cable no longer exists." };
    if (!WORKFLOW.includes(state2)) return { error: `Unknown state ${state2}.` };
    const prev = workflowState(c);
    const hist = c.workflow?.history ?? [];
    c.workflow = { state: state2, history: [...hist, { from: prev, to: state2, by, at: now2(), ...note ? { note } : {} }].slice(-50) };
    if (c.deployment_status !== "FAULT") c.deployment_status = LEGACY_STATUS[state2];
    return { ok: true };
  }
  function verify(file, target, result, { by = "", note = "" } = {}) {
    const e = eng(file);
    const rec = { id: uid2(), at: now2(), by, target, result, note, revisionNo: currentRevisionNo(file) };
    e.verifications.push(rec);
    if (target.kind === "cable") {
      const c = file.cables?.[target.id];
      if (!c) return { error: "That cable no longer exists." };
      c.verification = { status: result === "pass" ? "verified" : "failed", by, at: rec.at, revisionNo: rec.revisionNo, ...note ? { note } : {} };
      if (result === "pass") setWorkflow(file, target.id, "VERIFIED", { by, note: "verified" });
      else {
        c.deployment_status = "FAULT";
        c.workflow = { state: workflowState(c), history: [...c.workflow?.history ?? [], { from: workflowState(c), to: "FAULT", by, at: rec.at, note }] };
      }
    }
    return { id: rec.id };
  }
  function reportField(file, { cableId = null, type, note = "", by = "" }) {
    if (!ISSUE_TYPES.includes(type)) return { error: "Pick what is wrong." };
    const e = eng(file);
    const rec = { id: uid2(), at: now2(), by, cableId, type, note, status: "open", revisionNo: currentRevisionNo(file) };
    e.fieldChanges.push(rec);
    return { id: rec.id };
  }
  function resolveField(file, id, { decision, by = "", note = "" }) {
    const r = file.engineering?.fieldChanges?.find((x2) => x2.id === id);
    if (!r) return { error: "That report no longer exists." };
    r.status = decision;
    r.decidedBy = by;
    r.decidedAt = now2();
    if (note) r.decisionNote = note;
    return { ok: true };
  }
  function effectiveCase(file, c) {
    if (c.case_id) return c.case_id;
    const k = cableKind(file, c);
    if (k.kind === "internal") return { rackId: k.rackId };
    return null;
  }
  function cablesForRack(file, rackId) {
    const out = { internal: [], external: [] };
    for (const c of vals(file.cables)) {
      const a = deviceOfPort(file, c.source_port_id);
      const b = deviceOfPort(file, c.destination_port_id);
      const inA = a?.rack?.rackId === rackId;
      const inB = b?.rack?.rackId === rackId;
      if (inA && inB) out.internal.push(c);
      else if (inA || inB) out.external.push(c);
    }
    return out;
  }

  // src/production/eng/trace.js
  var trace_exports = {};
  __export(trace_exports, {
    pathText: () => pathText,
    trace: () => trace
  });
  var MAX_PATHS = 200;
  var MAX_DEPTH = 120;
  function throughDevice(file, portId, dir) {
    const port = file.ports?.[portId];
    const dev = port ? file.devices?.[port.deviceId] : null;
    if (!dev) return [];
    const out = [];
    for (const l of dev.links ?? []) {
      if (l.kind === "convert" || l.kind === "split") {
        if (dir === "down" && l.a === portId) out.push({ to: l.b, link: l });
        if (dir === "up" && l.b === portId) out.push({ to: l.a, link: l });
      } else {
        if (l.a === portId) out.push({ to: l.b, link: l });
        else if (l.b === portId) out.push({ to: l.a, link: l });
      }
    }
    const routes = file.routes ?? {};
    if (dir === "down") {
      for (const [outP, inP] of Object.entries(routes)) if (inP === portId && file.ports?.[outP]?.deviceId === dev.id) out.push({ to: outP, route: true });
    } else if (routes[portId] && file.ports?.[routes[portId]]?.deviceId === dev.id) out.push({ to: routes[portId], route: true });
    return out;
  }
  function isRouter(file, portId) {
    const dev = file.devices?.[file.ports?.[portId]?.deviceId];
    const k = file.gearProfiles?.[dev?.profileId]?.kind ?? "";
    return /router|switcher|matrix|videohub/i.test(`${k} ${dev?.label ?? ""}`);
  }
  function trace(file, start, { dir = "down" } = {}) {
    const idx = cableIndex(file);
    const paths = [];
    let loops = 0;
    let truncated = false;
    function walk(portId, mode, segs, seen, depth) {
      if (paths.length >= MAX_PATHS) {
        truncated = true;
        return;
      }
      if (depth > MAX_DEPTH) {
        paths.push(finish(segs, portId, "limit"));
        return;
      }
      const key2 = portId + "|" + mode;
      if (seen.has(key2)) {
        loops++;
        paths.push(finish(segs, portId, "loop"));
        return;
      }
      const seen2 = new Set(seen).add(key2);
      if (mode === "cable") {
        const lastCable = segs.length && segs[segs.length - 1].type === "cable" ? segs[segs.length - 1].cable.id : null;
        const cs = (idx.get(portId) ?? []).filter((c) => c.id !== lastCable);
        const nexts = cs.map((c) => ({ c, other: c.source_port_id === portId ? c.destination_port_id : c.source_port_id }));
        if (!nexts.length) {
          paths.push(finish(segs, portId, segs.length ? "open" : "unconnected"));
          return;
        }
        for (const { c, other } of nexts) walk(other, "device", [...segs, { type: "cable", cable: c, from: portId, to: other }], seen2, depth + 1);
      } else {
        const hops = throughDevice(file, portId, dir);
        if (!hops.length) {
          const routerNoRoute = isRouter(file, portId);
          paths.push(finish(segs, portId, routerNoRoute ? "unrouted" : "destination"));
          return;
        }
        for (const hp of hops) {
          const seg = hp.route ? { type: "route", from: portId, to: hp.to } : { type: "link", link: hp.link, from: portId, to: hp.to };
          walk(hp.to, "cable", [...segs, seg], seen2, depth + 1);
        }
      }
    }
    function finish(segs, endPort, reason) {
      const cables = segs.filter((s) => s.type === "cable").map((s) => s.cable);
      const known = cables.map(lengthFt).filter((x2) => x2 != null);
      const formats = [];
      for (const s of segs) {
        const p = file.ports?.[s.to];
        const f = p ? portSignal(p) : null;
        if (f && f !== "UNASSIGNED" && formats[formats.length - 1] !== f) formats.push(f);
      }
      const conversions = segs.filter((s) => s.type === "link" && s.link?.kind === "convert").length;
      const verified = cables.filter((c) => c.verification?.status === "verified").length;
      const patched = cables.filter((c) => ["PATCHED", "TESTED", "VERIFIED"].includes(workflowState(c))).length;
      return {
        segments: segs,
        end: endPort,
        endName: portName(file, endPort),
        reason,
        cableCount: cables.length,
        lengthFt: known.reduce((a, b) => a + b, 0),
        unknownLengths: cables.length - known.length,
        formats,
        conversions,
        routed: segs.some((s) => s.type === "route"),
        // planned = in the show file; configured = uses a router crosspoint; verified = every cable verified
        status: cables.length && verified === cables.length ? "verified" : segs.some((s) => s.type === "route") ? "configured" : "planned",
        verifiedCables: verified,
        patchedCables: patched,
        assumptions: [
          ...cables.length - known.length ? [`${cables.length - known.length} cable length(s) not set`] : [],
          ...cables.length - verified ? [`${cables.length - verified} cable(s) not verified`] : [],
          ...reason === "unrouted" ? ["Router/switcher crosspoint not configured in GENLOCK"] : [],
          ...reason === "open" ? ["Path ends at a port with no onward cable"] : []
        ]
      };
    }
    let starts = [];
    if (start?.cableId) {
      const c = file.cables?.[start.cableId];
      if (c) starts = [{ port: dir === "down" ? c.source_port_id : c.destination_port_id, mode: "cable" }];
    } else if (start?.deviceId) {
      const ps = vals(file.ports).filter((p) => p.deviceId === start.deviceId && (dir === "down" ? p.dir !== "in" : p.dir !== "out"));
      starts = ps.filter((p) => idx.has(p.id)).map((p) => ({ port: p.id, mode: "cable" }));
    } else {
      const portId = start?.portId ?? start;
      const p = file.ports?.[portId];
      if (p) {
        const first = dir === "down" && p.dir === "in" || dir === "up" && p.dir === "out" ? "device" : "cable";
        starts = [{ port: portId, mode: first }];
      }
    }
    for (const s of starts) walk(s.port, s.mode, [], /* @__PURE__ */ new Set(), 0);
    return { start, dir, paths, loops, truncated };
  }
  function pathText(file, path2, startPort) {
    const out = [];
    const first = path2.segments[0]?.from ?? startPort;
    if (first) out.push(portLocation(file, first));
    for (const s of path2.segments) {
      if (s.type === "cable") out.push(`${s.cable.cable_tag}${lengthFt(s.cable) ? ` (${lengthFt(s.cable)} ft)` : ""}`);
      else if (s.type === "route") out.push("[router crosspoint]");
      out.push(portLocation(file, s.to));
    }
    return out;
  }

  // src/production/eng/validate.js
  var validate_exports = {};
  __export(validate_exports, {
    SEVERITIES: () => SEVERITIES,
    SEV_NAME: () => SEV_NAME,
    counts: () => counts2,
    validate: () => validate
  });

  // src/production/eng/rackpower.js
  var rackpower_exports = {};
  __export(rackpower_exports, {
    LOAD_ASSUMPTION: () => LOAD_ASSUMPTION,
    distros: () => distros,
    feedSet: () => feedSet,
    feedsOf: () => feedsOf,
    findings: () => findings,
    ipValid: () => ipValid,
    isDistro: () => isDistro,
    isPassive: () => isPassive,
    loads: () => loads,
    networkPlan: () => networkPlan,
    psuCount: () => psuCount,
    setDistro: () => setDistro,
    setFeed: () => setFeed,
    vlanValid: () => vlanValid,
    wattsOf: () => wattsOf
  });
  var DISTRO_KINDS = ["pdu", "ups"];
  function isDistro(file, dev) {
    if (!dev) return false;
    if (dev.power?.distro != null) return !!dev.power.distro;
    return DISTRO_KINDS.includes(profileOf(file, dev)?.kind);
  }
  function psuCount(file, dev) {
    if (dev?.power?.psu) return dev.power.psu;
    const row = (profileOf(file, dev)?.rows ?? []).find((r) => /^psu$/i.test(r[0]));
    if (!row) return null;
    if (/dual|redundant|2\s*×|\b2\b/i.test(row[1])) return 2;
    if (/single|\b1\b/i.test(row[1])) return 1;
    return null;
  }
  var PASSIVE = ["patch", "blank", "shelf", "vent", "cablemgr", "lacing", "drawer"];
  var isPassive = (file, dev) => !!dev?.eng?.panelId || PASSIVE.includes(profileOf(file, dev)?.kind);
  var wattsOf = (file, dev) => {
    const w = profileOf(file, dev)?.w;
    return Number.isFinite(w) ? w : null;
  };
  function distros(file) {
    return vals(file.devices).filter((d) => isDistro(file, d));
  }
  function setDistro(file, devId, patch) {
    const d = file.devices?.[devId];
    if (!d) return { error: "That device is no longer in the show." };
    const num = (v) => v === "" || v == null ? null : Number.isFinite(+v) && +v > 0 ? +v : NaN;
    const next = { ...d.power ?? {}, distro: true };
    for (const k of ["ratingA", "volts", "outlets"]) if (k in patch) {
      const n = num(patch[k]);
      if (Number.isNaN(n)) return { error: `${k === "ratingA" ? "Rating" : k === "volts" ? "Voltage" : "Outlets"} must be a positive number.` };
      next[k] = n;
    }
    d.power = next;
    log2(file, "power", `${d.label} distribution ${JSON.stringify(patch)}`);
    return { ok: true };
  }
  function setFeed(file, devId, idx, { from = null, outlet = null, circuit = "" }) {
    const d = file.devices?.[devId];
    if (!d) return { error: "That device is no longer in the show." };
    if (from && !isDistro(file, file.devices[from])) return { error: "Pick a PDU or UPS (or mark the feeding device as power distribution first)." };
    if (from === devId) return { error: "A device cannot feed itself." };
    const o = outlet === "" || outlet == null ? null : Math.floor(+outlet);
    if (o != null && !(o >= 1)) return { error: "Outlet must be a whole number from 1." };
    const cap3 = file.devices[from]?.power?.outlets;
    if (from && o != null && cap3 && o > cap3) return { error: `${file.devices[from].label} has ${cap3} outlets.` };
    if (from && o != null) {
      const taken = feedsOf(file).find((x2) => x2.from === from && x2.outlet === o && !(x2.deviceId === devId && x2.idx === idx));
      if (taken) return { error: `Outlet ${o} on ${file.devices[from].label} already feeds ${file.devices[taken.deviceId].label}.` };
    }
    const feeds = [...d.power?.feeds ?? []];
    while (feeds.length <= idx) feeds.push({ from: null, outlet: null, circuit: "" });
    feeds[idx] = { from: from || null, outlet: o, circuit: from ? "" : String(circuit ?? "").trim() };
    d.power = { ...d.power ?? {}, feeds };
    log2(file, "power", `${d.label} feed ${"AB"[idx] ?? idx + 1}: ${from ? `${file.devices[from].label}${o ? ` outlet ${o}` : ""}` : circuit || "cleared"}`);
    return { ok: true };
  }
  var feedSet = (f) => !!(f && (f.from || f.circuit));
  function feedsOf(file) {
    const out = [];
    for (const d of vals(file.devices)) (d.power?.feeds ?? []).forEach((f, idx) => feedSet(f) && out.push({ deviceId: d.id, idx, ...f }));
    return out;
  }
  function loads(file) {
    const by = /* @__PURE__ */ new Map();
    const key2 = (f) => f.from ? `d:${f.from}` : `c:${f.circuit}`;
    for (const f of feedsOf(file)) {
      const k = key2(f);
      if (!by.has(k)) by.set(k, { key: k, from: f.from, circuit: f.circuit, devices: [], watts: 0, unknown: 0 });
      const e = by.get(k);
      const dev = file.devices[f.deviceId];
      const w = wattsOf(file, dev);
      e.devices.push({ id: dev.id, label: dev.label, feed: "AB"[f.idx] ?? String(f.idx + 1), outlet: f.outlet, w });
      if (w == null) e.unknown++;
      else e.watts += w;
    }
    return [...by.values()].map((e) => {
      const dist2 = e.from ? file.devices[e.from] : null;
      const volts = dist2?.power?.volts ?? null;
      const ratingA = dist2?.power?.ratingA ?? null;
      const amps = volts ? Math.round(e.watts / volts * 10) / 10 : null;
      const pct3 = amps != null && ratingA ? Math.round(amps / ratingA * 100) : null;
      return { ...e, name: dist2 ? dist2.label : `Circuit ${e.circuit}`, rack: dist2?.rack?.rackId ?? null, volts, ratingA, amps, pct: pct3, atLeast: e.unknown > 0 };
    });
  }
  var LOAD_ASSUMPTION = "Each power supply is counted at the device\u2019s full wattage (a dual-supply device must survive losing one feed). Wattage comes from the equipment definitions only.";
  function ipValid(ip) {
    const m = String(ip ?? "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    return !!m && m.slice(1).every((x2) => +x2 <= 255 && String(+x2) === x2);
  }
  var vlanValid = (v) => v === "" || v == null || /^\d+$/.test(String(v)) && +v >= 1 && +v <= 4094;
  function networkPlan(file, rackId = null) {
    const idx = cableIndex(file);
    const rows = [];
    for (const p of vals(file.ports)) {
      const d = file.devices?.[p.deviceId];
      if (!d || rackId && d.rack?.rackId !== rackId) continue;
      const isNet = p.net || portSignal(p) === "NETWORK";
      if (!isNet) continue;
      const c = (idx.get(p.id) ?? [])[0];
      const far = c ? c.source_port_id === p.id ? c.destination_port_id : c.source_port_id : null;
      rows.push({ portId: p.id, device: d.label, rack: d.rack?.rackId ? rackCode(file.racks[d.rack.rackId]) : "", port: p.label, ip: p.net?.ip ?? "", vlan: p.net?.vlan ?? "", host: p.net?.host ?? "", cable: c?.cable_tag ?? "", far: far ? portName(file, far) : "" });
    }
    return rows.sort((a, b) => (a.rack + a.device + a.port).localeCompare(b.rack + b.device + b.port, void 0, { numeric: true }));
  }
  function findings(file, F3) {
    const out = [];
    const planned = new Set(feedsOf(file).map((f) => file.devices[f.deviceId]?.rack?.rackId).filter(Boolean));
    for (const d of vals(file.devices)) {
      const rid = d.rack?.rackId;
      if (!rid || !planned.has(rid) || isDistro(file, d)) continue;
      if (isPassive(file, d)) continue;
      const feeds = (d.power?.feeds ?? []).filter(feedSet);
      const n = psuCount(file, d);
      if (!feeds.length) out.push(F3("power-feed", "warning", `${d.label}: no power feed`, `Other gear in ${rackCode(file.racks[rid])} has feeds assigned; this one does not.`, "Assign a PDU outlet or circuit in the rack\u2019s Power tab (or mark it as needing no power).", { device: d.id, rack: rid, key: "pf" + d.id }));
      else if (n === 2 && feeds.length < 2) out.push(F3("power-b", "warning", `${d.label}: second power supply not fed`, "The definition lists dual power supplies; only one feed is assigned.", "Assign feed B, ideally from a different PDU.", { device: d.id, rack: rid, key: "pb" + d.id }));
      if (feeds.length >= 2 && feeds[0].from && feeds[0].from === feeds[1].from) out.push(F3("power-same", "warning", `${d.label}: both supplies on ${file.devices[feeds[0].from]?.label}`, "Losing that PDU drops the device.", "Feed A and B from different PDUs.", { device: d.id, key: "ps" + d.id }));
      if (wattsOf(file, d) == null) out.push(F3("power-w", "unverified", `${d.label}: power draw unknown`, "The definition has no wattage, so PDU loads are incomplete.", "Enter the wattage in the definition from the manufacturer sheet.", { device: d.id, key: "pw" + d.id }));
    }
    const seen = /* @__PURE__ */ new Map();
    for (const f of feedsOf(file)) {
      if (!f.from || f.outlet == null) continue;
      const k = `${f.from}|${f.outlet}`;
      if (seen.has(k)) out.push(F3("power-outlet", "critical", `${file.devices[f.from]?.label} outlet ${f.outlet} used twice`, `${file.devices[seen.get(k)]?.label} and ${file.devices[f.deviceId]?.label}.`, "Move one to a free outlet.", { device: f.deviceId, key: k }));
      else seen.set(k, f.deviceId);
    }
    for (const L of loads(file)) {
      if (!L.from) continue;
      if (L.pct != null && L.pct > 100) out.push(F3("power-over", "blocking", `${L.name}: ${L.amps} A on a ${L.ratingA} A rating (${L.pct}%)`, LOAD_ASSUMPTION, "Move loads to another PDU or circuit.", { device: L.from, key: "po" + L.from }));
      else if (L.pct != null && L.pct > 80) out.push(F3("power-80", "warning", `${L.name}: ${L.pct}% of its rating`, `${L.amps} A of ${L.ratingA} A. ${LOAD_ASSUMPTION}`, "Keep continuous load at or under 80%.", { device: L.from, key: "p8" + L.from }));
      if (L.ratingA == null || L.volts == null) out.push(F3("power-rating", "unverified", `${L.name}: rating or voltage not entered`, `${L.watts} W assigned${L.unknown ? ` plus ${L.unknown} device(s) of unknown draw` : ""}; percentage cannot be checked.`, "Enter the PDU\u2019s rating (A) and supply voltage in the Power tab.", { device: L.from, key: "pr" + L.from }));
    }
    const ips = /* @__PURE__ */ new Map();
    for (const p of vals(file.ports)) {
      const ip = p.net?.ip?.trim();
      if (!ip) continue;
      if (!ipValid(ip)) out.push(F3("ip-bad", "warning", `${portName(file, p.id)}: "${ip}" is not an IPv4 address`, "Use dotted form, e.g. 10.0.0.21.", "Correct the address in the Network tab.", { key: "ib" + p.id, device: p.deviceId }));
      ips.set(ip, [...ips.get(ip) ?? [], p]);
      if (!vlanValid(p.net?.vlan)) out.push(F3("vlan-bad", "warning", `${portName(file, p.id)}: VLAN "${p.net.vlan}" is out of range`, "VLAN IDs run 1\u20134094.", "Correct the VLAN.", { key: "vb" + p.id, device: p.deviceId }));
    }
    for (const [ip, ps] of ips) if (ps.length > 1) out.push(F3("ip-dup", "critical", `IP ${ip} is used ${ps.length} times`, ps.map((p) => portName(file, p.id)).join(", "), "Give each interface its own address.", { key: "id" + ip, device: ps[1].deviceId }));
    return out;
  }

  // src/production/eng/looms.js
  var looms_exports = {};
  __export(looms_exports, {
    XD_PROFILE: () => XD_PROFILE,
    addToLoom: () => addToLoom,
    applyXdRule: () => applyXdRule,
    cableMembers: () => cableMembers,
    caseLabel: () => caseLabel,
    createLoom: () => createLoom,
    deleteLoom: () => deleteLoom,
    editLoom: () => editLoom,
    expandXd: () => expandXd,
    isXd: () => isXd,
    loomCandidates: () => loomCandidates,
    loomList: () => loomList,
    loomOfCable: () => loomOfCable,
    loomSummary: () => loomSummary,
    rackOfDevice: () => rackOfDevice,
    removeFromLoom: () => removeFromLoom,
    setLoomCase: () => setLoomCase,
    syncLoomFields: () => syncLoomFields,
    wallMounted: () => wallMounted,
    xdFindings: () => xdFindings,
    xdGroupOf: () => xdGroupOf,
    xdGroups: () => xdGroups,
    xdOf: () => xdOf
  });
  var XD_PROFILE = "cus-brompton-tessera-xd";
  function isXd(f, dev) {
    if (!dev) return false;
    if (dev.profileId === XD_PROFILE || dev.eng?.xd === true) return true;
    const p = f.gearProfiles?.[dev.profileId];
    return /\bXD\b/.test(`${p?.model ?? ""} ${p?.name ?? ""}`) || /\bXD\b/.test(dev.label ?? "");
  }
  var wallMounted = (dev) => !!dev && !dev.rack?.rackId && (dev.mount ?? "wall") === "wall";
  function isDataEthercon(f, c, portId) {
    const p = f.ports?.[portId];
    if (!p) return false;
    if (portSignal(p) === "POWER" || c.signal_layer === "POWER") return false;
    const k = normConnector(p.connector);
    return k === "etherCON" || k === "RJ45" || /ethercon/i.test(c.cable_type_model ?? "");
  }
  function xdOf(f, c) {
    for (const pid of [c.source_port_id, c.destination_port_id]) {
      const d = deviceOfPort(f, pid);
      if (!isXd(f, d) || !wallMounted(d)) continue;
      if (f.ports[pid]?.dir === "in") continue;
      if (isDataEthercon(f, c, pid)) return d.id;
    }
    return null;
  }
  function xdGroups(f) {
    const m = /* @__PURE__ */ new Map();
    for (const c of vals(f.cables)) {
      const x2 = xdOf(f, c);
      if (!x2) continue;
      if (!m.has(x2)) m.set(x2, []);
      m.get(x2).push(c.id);
    }
    const tag = (id) => String(f.cables[id]?.cable_tag ?? "");
    for (const ids of m.values()) ids.sort((a, b) => tag(a).localeCompare(tag(b), void 0, { numeric: true }));
    return m;
  }
  function xdGroupOf(f, cid) {
    const c = f.cables?.[cid];
    const x2 = c ? xdOf(f, c) : null;
    return x2 ? xdGroups(f).get(x2) : null;
  }
  function expandXd(f, ids) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const id of ids) for (const x2 of xdGroupOf(f, id) ?? [id]) if (!seen.has(x2) && f.cables?.[x2]) seen.add(x2), out.push(x2);
    return out;
  }
  var loomList = (f) => vals(f.looms).sort((a, b) => String(a.code).localeCompare(String(b.code), void 0, { numeric: true }));
  var cableMembers = (L) => vals(L?.members).filter((m) => m.ref?.kind === "cable");
  function loomOfCable(f, cid) {
    for (const L of loomList(f)) if (cableMembers(L).some((m) => m.ref.id === cid)) return L;
    return null;
  }
  function snapOf(f, cid) {
    const c = f.cables[cid];
    const pn = (pid) => {
      const p = f.ports?.[pid];
      const d = p ? f.devices?.[p.deviceId] : null;
      return p ? `${d?.label ?? "?"} \xB7 ${p.label}` : "";
    };
    return { src: c.source_port_id, dst: c.destination_port_id, tag: c.cable_tag, layer: c.signal_layer ?? "", fromTxt: pn(c.source_port_id), toTxt: pn(c.destination_port_id) };
  }
  function addMembers(f, L, ids) {
    L.members ?? (L.members = {});
    const rule = eng(f).naming.loomMember;
    const used = new Set(vals(L.members).map((m) => m.code).filter(Boolean));
    let n = rule.start;
    const added = [];
    for (const id of ids) {
      if (cableMembers(L).some((m) => m.ref.id === id)) continue;
      let code = format(rule.pattern, n, { loom: L.code });
      while (used.has(code)) code = format(rule.pattern, ++n, { loom: L.code });
      used.add(code);
      const mid = uid2();
      L.members[mid] = { id: mid, ref: { kind: "cable", id, origin: f.cables[id].origin }, snap: snapOf(f, id), code, role: "", drop: null, entry: null, allow: null, notes: "", added: now2() };
      if (L.dismissed) delete L.dismissed[`c:${id}`];
      added.push(id);
    }
    return added;
  }
  function scopeFor(f, ids) {
    const xs = new Set(ids.map((id) => xdOf(f, f.cables[id])).filter(Boolean));
    if (xs.size === 1) return { kind: "device", deviceId: [...xs][0] };
    const racks = /* @__PURE__ */ new Set();
    for (const id of ids) {
      const c = f.cables[id];
      const ra = deviceOfPort(f, c.source_port_id)?.rack?.rackId;
      const rb = deviceOfPort(f, c.destination_port_id)?.rack?.rackId;
      racks.add(ra ?? rb ?? "-");
    }
    return racks.size === 1 && !racks.has("-") ? { kind: "rack", rackId: [...racks][0] } : { kind: "show" };
  }
  function conflicts(f, ids, exceptLoomId) {
    const out = [];
    for (const id of ids) {
      const L = loomOfCable(f, id);
      if (L && L.id !== exceptLoomId) out.push({ id, tag: f.cables[id].cable_tag, loom: L });
    }
    return out;
  }
  var conflictText = (cs) => cs.slice(0, 3).map((x2) => `${x2.tag} is already in loom ${x2.loom.code}`).join("; ") + (cs.length > 3 ? ` and ${cs.length - 3} more` : "") + ".";
  function createLoom(f, { code = "", name = "", cableIds = [], caseId = null } = {}) {
    const ids = expandXd(f, cableIds);
    if (!ids.length) return { error: "Pick at least one cable for the loom." };
    const cs = conflicts(f, ids, null);
    if (cs.length) return { error: conflictText(cs), conflicts: cs };
    const c = String(code).trim() || nextCode(f, "loom");
    if (vals(f.looms).some((l) => String(l.code).toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another loom.` };
    if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: "That case is no longer in the show." };
    f.looms ?? (f.looms = {});
    const id = uid2();
    const L = f.looms[id] = { id, code: c, name: String(name).trim(), scope: scopeFor(f, ids), dept: "cab", members: {}, dismissed: {}, stock: {}, spares: [], extras: [], caseId: caseId || null, issued: [], seed: [], created: now2() };
    addMembers(f, L, ids);
    syncLoomFields(f);
    const extra = ids.length - new Set(cableIds).size;
    log2(f, "loom", `New loom ${c} with ${ids.length} cable(s)${extra > 0 ? ` (${extra} added by the XD rule)` : ""}`);
    return { id, added: ids, byXdRule: Math.max(0, extra) };
  }
  function addToLoom(f, loomId, cableIds, { move = false } = {}) {
    const L = f.looms?.[loomId];
    if (!L) return { error: "That loom is no longer in the show." };
    const ids = expandXd(f, cableIds);
    const cs = conflicts(f, ids, loomId);
    if (cs.length && !move) return { error: conflictText(cs), conflicts: cs };
    for (const x2 of cs) for (const [mid, m] of Object.entries(x2.loom.members ?? {})) if (m.ref?.kind === "cable" && m.ref.id === x2.id) delete x2.loom.members[mid], x2.loom.stock && delete x2.loom.stock[mid];
    const added = addMembers(f, L, ids);
    syncLoomFields(f);
    if (added.length) log2(f, "loom", `${L.code}: added ${added.map((id) => f.cables[id].cable_tag).join(", ")}${cs.length ? ` (moved from ${[...new Set(cs.map((x2) => x2.loom.code))].join(", ")})` : ""}`);
    return { added, moved: cs.length };
  }
  function removeFromLoom(f, loomId, cid) {
    const L = f.looms?.[loomId];
    if (!L) return { removed: [] };
    const ids = new Set(expandXd(f, [cid]));
    const removed = [];
    for (const [mid, m] of Object.entries(L.members ?? {})) {
      if (m.ref?.kind === "cable" && ids.has(m.ref.id)) {
        delete L.members[mid];
        if (L.stock) delete L.stock[mid];
        removed.push(m.ref.id);
      }
    }
    syncLoomFields(f);
    if (removed.length) log2(f, "loom", `${L.code}: removed ${removed.map((id) => f.cables[id]?.cable_tag ?? id).join(", ")}`);
    return { removed };
  }
  function editLoom(f, loomId, { code, name } = {}) {
    const L = f.looms?.[loomId];
    if (!L) return { error: "That loom is no longer in the show." };
    if (code != null) {
      const c = String(code).trim();
      if (!c) return { error: "A loom needs a code." };
      if (vals(f.looms).some((l) => l.id !== loomId && String(l.code).toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another loom.` };
      if (c !== L.code && (L.issued ?? []).length) return { error: `${L.code} has issued sheets; its code is printed on them, so it stays.` };
      L.code = c;
    }
    if (name != null) L.name = String(name).trim();
    syncLoomFields(f);
    return { ok: true };
  }
  function setLoomCase(f, loomId, caseId) {
    const L = f.looms?.[loomId];
    if (!L) return { error: "That loom is no longer in the show." };
    if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: "That case is no longer in the show." };
    L.caseId = caseId || null;
    syncLoomFields(f);
    log2(f, "loom", `${L.code}: case ${caseId ? caseLabel(f, caseId) : "cleared"}`);
    return { ok: true };
  }
  function deleteLoom(f, loomId) {
    const L = f.looms?.[loomId];
    if (!L) return { ok: true };
    if ((L.issued ?? []).length) return { error: `${L.code} has issued loom sheets and is kept. Remove its cables instead.` };
    delete f.looms[loomId];
    syncLoomFields(f);
    log2(f, "loom", `Deleted loom ${L.code}`);
    return { ok: true };
  }
  function syncLoomFields(f) {
    let n = 0;
    for (const L of loomList(f)) {
      const have = cableMembers(L).map((m) => m.ref.id).filter((id) => f.cables?.[id]);
      const want = expandXd(f, have).filter((id) => !loomOfCable(f, id) || loomOfCable(f, id).id === L.id);
      if (want.length > have.length) n += addMembers(f, L, want).length;
    }
    const owner = /* @__PURE__ */ new Map();
    for (const L of loomList(f)) for (const m of cableMembers(L)) if (f.cables?.[m.ref.id] && !owner.has(m.ref.id)) owner.set(m.ref.id, L);
    for (const c of vals(f.cables)) {
      const back = (k, b) => {
        c[b] != null ? c[k] = c[b] : delete c[k];
        delete c[b];
      };
      const L = owner.get(c.id);
      if (L) {
        if (!c.loomId) {
          c.loomBefore = c.loom ?? null;
          n++;
        }
        if (c.loom !== L.code) c.loom = L.code, n++;
        if (c.loomId !== L.id) c.loomId = L.id, n++;
        if (L.caseId) {
          if (!c.caseFromLoom) c.caseBefore = c.case_id ?? null;
          if (c.case_id !== L.caseId) c.case_id = L.caseId, n++;
          if (c.caseFromLoom !== L.id) c.caseFromLoom = L.id, n++;
        } else if (c.caseFromLoom) {
          back("case_id", "caseBefore");
          delete c.caseFromLoom;
          n++;
        }
      } else if (c.loomId) {
        const old = f.looms?.[c.loomId];
        if (!old || c.loom === old.code) back("loom", "loomBefore");
        else delete c.loomBefore;
        delete c.loomId;
        if (c.caseFromLoom) back("case_id", "caseBefore"), delete c.caseFromLoom;
        n++;
      }
    }
    return n;
  }
  function caseLabel(f, caseId) {
    const cs = f.truck?.cases ?? [];
    const k = cs.find((x2) => x2.id === caseId);
    if (!k) return "(missing case)";
    const same = cs.filter((x2) => x2.name === k.name);
    const base = k.code ? `${k.code} \xB7 ${k.name}` : k.name;
    return same.length > 1 && !k.code ? `${k.name} #${same.indexOf(k) + 1}` : base;
  }
  function loomSummary(f) {
    return loomList(f).map((L) => {
      const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] ?? null })).sort((a, b) => String(a.m.code ?? a.c?.cable_tag ?? "").localeCompare(String(b.m.code ?? b.c?.cable_tag ?? ""), void 0, { numeric: true }));
      const live = ms.filter((x2) => x2.c);
      const lens = live.map((x2) => lengthFt(x2.c)).filter((v) => v != null);
      const xds = [...new Set(live.map((x2) => xdOf(f, x2.c)).filter(Boolean))];
      const sigs = [...new Set(live.map((x2) => x2.c.signal_layer).filter(Boolean))];
      const scope = L.scope?.kind === "rack" ? rackCode(f.racks?.[L.scope.rackId]) : L.scope?.kind === "device" ? f.devices?.[L.scope.deviceId]?.label ?? "?" : L.scope?.kind === "led" ? f.ledWalls?.[L.scope.wallId]?.name ?? "Screen" : "Show-wide";
      return {
        id: L.id,
        code: L.code,
        name: L.name,
        scope,
        members: ms,
        count: live.length,
        missing: ms.length - live.length,
        other: vals(L.members).length - ms.length,
        // breakouts / motors / spares the worksheet manages
        longest: lens.length ? Math.max(...lens) : null,
        noLength: live.length - lens.length,
        signals: sigs,
        caseId: L.caseId ?? null,
        caseLabel: L.caseId ? caseLabel(f, L.caseId) : null,
        xds: xds.map((id) => f.devices[id]?.label ?? id),
        issued: (L.issued ?? []).length,
        external: live.filter((x2) => cableKind(f, x2.c).kind === "external").length
      };
    });
  }
  function loomCandidates(f) {
    return vals(f.cables).filter((c) => cableKind(f, c).kind === "external" && !loomOfCable(f, c.id)).sort((a, b) => String(a.cable_tag).localeCompare(String(b.cable_tag), void 0, { numeric: true }));
  }
  function xdFindings(f) {
    const out = [];
    for (const [xd, ids] of xdGroups(f)) {
      const dev = f.devices[xd];
      const looms = new Set(ids.map((id) => loomOfCable(f, id)?.id ?? null));
      const tags = (xs) => xs.map((id) => f.cables[id].cable_tag).join(", ");
      const real = [...looms].filter(Boolean);
      if (real.length > 1) out.push({ rule: "xd-split", sev: "blocking", title: `${dev.label}: data cables split across looms`, detail: `Wall-mounted XD cables are one loom per XD. ${tags(ids)} are in ${real.map((id) => f.looms[id].code).join(" and ")}.`, fix: "Move them into one loom.", links: { cable: ids[0], device: xd } });
      if (real.length && looms.has(null)) out.push({ rule: "xd-partial", sev: "warning", title: `${dev.label}: only part of the XD is loomed`, detail: `${tags(ids.filter((id) => !loomOfCable(f, id)))} are not in the XD's loom.`, fix: "Add them to the loom (Looms \u203A Apply XD rule).", links: { cable: ids[0], device: xd } });
      const cases = new Set(ids.map((id) => f.cables[id].case_id ?? null));
      if (real.length === 1 && !looms.has(null) && cases.size > 1) out.push({ rule: "xd-case", sev: "warning", title: `${dev.label}: XD cables in different cases`, detail: `Cables of one XD loom travel in one case.`, fix: "Set the case on the loom.", links: { cable: ids[0], device: xd } });
    }
    return out;
  }
  function applyXdRule(f) {
    let added = 0;
    for (const [, ids] of xdGroups(f)) {
      const L = ids.map((id) => loomOfCable(f, id)).find(Boolean);
      if (!L) continue;
      const free = ids.filter((id) => !loomOfCable(f, id));
      if (free.length) added += addMembers(f, L, free).length;
    }
    syncLoomFields(f);
    if (added) log2(f, "loom", `XD rule: ${added} cable(s) joined their XD loom`);
    return added;
  }

  // src/production/eng/validate.js
  var SEVERITIES = ["critical", "blocking", "warning", "info", "unverified"];
  var SEV_NAME = { critical: "Critical", blocking: "Blocking", warning: "Warning", info: "Information", unverified: "Unverified" };
  var F = (rule, severity, title, detail, fix, links) => ({ id: `${rule}:${links.cable ?? links.device ?? links.rack ?? links.panel ?? links.loom ?? links.key ?? ""}`, rule, severity, title, detail, fix, links });
  function validate(file) {
    const out = [];
    const idx = cableIndex(file);
    const cables = vals(file.cables);
    for (const c of cables) {
      const pa = file.ports?.[c.source_port_id];
      const pb = file.ports?.[c.destination_port_id];
      if (!pa || !pb) {
        out.push(F("dangling", "critical", `${c.cable_tag}: an end points at a port that no longer exists`, `${pa ? "" : "Source"}${!pa && !pb ? " and " : ""}${pb ? "" : "destination"} port missing.`, "Re-patch the cable to a real port or delete it.", { cable: c.id }));
        continue;
      }
      if (pa.dir === "in" && pb.dir === "in") out.push(F("dir", "blocking", `${c.cable_tag}: input to input`, `${portName(file, pa.id)} and ${portName(file, pb.id)} are both inputs.`, "Patch one end to an output.", { cable: c.id }));
      if (pa.dir === "out" && pb.dir === "out") out.push(F("dir", "blocking", `${c.cable_tag}: output to output`, `${portName(file, pa.id)} and ${portName(file, pb.id)} are both outputs.`, "Patch one end to an input.", { cable: c.id }));
      if (mates(pa.connector, pb.connector) === false && !/hybrid|adapter|breakout|→|to /i.test(c.cable_type_model ?? "")) out.push(F("conn", "warning", `${c.cable_tag}: connectors do not mate`, `${pa.connector} at ${portName(file, pa.id)}, ${pb.connector} at ${portName(file, pb.id)}.`, "Specify a hybrid cable or add an adapter/converter.", { cable: c.id }));
      const sa = portSignal(pa);
      const sb = portSignal(pb);
      if (sa !== "UNASSIGNED" && sb !== "UNASSIGNED" && sa !== sb && !(["REF", "GENLOCK"].includes(sa) && ["REF", "GENLOCK"].includes(sb))) out.push(F("format", "warning", `${c.cable_tag}: ${SIGNAL_BY_ID[sa]?.name} into ${SIGNAL_BY_ID[sb]?.name}`, "The two ports carry different signal types.", "Add a conversion device in the path, or correct the port definitions.", { cable: c.id }));
      if (!c.cable_type_model) out.push(F("spec", "warning", `${c.cable_tag}: no cable specification`, "Cable type/model is empty.", "Pick a cable type.", { cable: c.id }));
      if (lengthFt(c) == null) out.push(F("length", "blocking", `${c.cable_tag}: no length`, "Length is not set, so stock, weight and labels are incomplete.", "Enter a length or calculate it from a venue route.", { cable: c.id }));
      else if (c.length_est) out.push(F("length-est", "unverified", `${c.cable_tag}: length is an estimate`, "Length was estimated, not measured or confirmed.", "Confirm on site or from drawings.", { cable: c.id }));
      if (c.deployment_status === "FAULT") out.push(F("fault", "critical", `${c.cable_tag}: flagged faulty`, c.verification?.note || "Crew or shop marked this cable as a fault.", "Replace or repair, then re-test.", { cable: c.id }));
      if (c.verification?.status === "changed") out.push(F("changed", "blocking", `${c.cable_tag}: changed after verification`, "The connection was edited after it was verified.", "Re-test and record verification again.", { cable: c.id }));
      const k = cableKind(file, c);
      if (k.kind === "external" && !c.case_id && !c.loomId) out.push(F("case", "warning", `${c.cable_tag}: not in a case or loom`, "External cable has no case or loom assignment.", "Assign it to a loom or cable case.", { cable: c.id }));
      if (c.route_need_ft && lengthFt(c) != null && lengthFt(c) < c.route_need_ft) out.push(F("short", "critical", `${c.cable_tag}: too short for its route`, `Route needs ${c.route_need_ft} ft, cable is ${lengthFt(c)} ft.`, "Select a longer stock length or re-route.", { cable: c.id }));
    }
    for (const [pid, cs] of idx) if (cs.length > 1 && file.ports?.[pid]) out.push(F("dup", "critical", `${portName(file, pid)} has ${cs.length} cables`, `Cables ${cs.map((c) => c.cable_tag).join(", ")} all land on this port.`, "Move all but one cable to free ports.", { key: pid, port: pid, cable: cs[0].id }));
    const byTag = /* @__PURE__ */ new Map();
    for (const c of cables) byTag.set(c.cable_tag, [...byTag.get(c.cable_tag) ?? [], c]);
    for (const [tag, cs] of byTag) if (tag && cs.length > 1) out.push(F("dup-id", "blocking", `Cable ID ${tag} is used ${cs.length} times`, "Labels and crew sheets cannot tell these apart.", "Renumber one of them.", { cable: cs[1].id, key: tag }));
    const byAsset = /* @__PURE__ */ new Map();
    for (const c of cables) if (c.asset_id) byAsset.set(c.asset_id, [...byAsset.get(c.asset_id) ?? [], c]);
    for (const [a, cs] of byAsset) if (cs.length > 1) out.push(F("dup-asset", "critical", `Asset ${a} assigned to ${cs.length} cables`, cs.map((c) => c.cable_tag).join(", "), "Assign each physical asset once.", { cable: cs[1].id, key: a }));
    for (const d of vals(file.devices)) {
      const p = profileOf(file, d);
      if (d.profileId && !p) out.push(F("profile", "unverified", `${d.label}: equipment definition missing`, `Profile ${d.profileId} is not in this show's library.`, "Re-link the device to a library definition.", { device: d.id }));
      if (p?.est) out.push(F("est", "unverified", `${d.label}: specification is an estimate`, `${p.name} is marked as estimated in the library.`, "Confirm weight, power and ports from the manufacturer sheet.", { device: d.id, key: p.id + d.id }));
    }
    for (const r of vals(file.racks)) {
      const devs = vals(file.devices).filter((d) => d.rack?.rackId === r.id);
      const occ = /* @__PURE__ */ new Map();
      for (const d of devs) {
        const p = profileOf(file, d);
        const ru = Math.max(1, p?.ru ?? 1);
        const side = d.rack.side ?? "front";
        for (let u = d.rack.ru; u < d.rack.ru + ru; u++) {
          const k = `${side}|${u}`;
          if (occ.has(k) && occ.get(k) !== d.id) out.push(F("overlap", "blocking", `${rackCode(r)} U${u}: ${file.devices[occ.get(k)].label} and ${d.label} overlap`, `Both are mounted ${side} at U${u}.`, "Move one of them.", { rack: r.id, device: d.id, key: `${r.id}${u}${side}` }));
          occ.set(k, d.id);
        }
        if (d.rack.ru + ru - 1 > (r.ru ?? 0)) out.push(F("overflow", "blocking", `${d.label} runs past the top of ${rackCode(r)}`, `Needs U${d.rack.ru}\u2013U${d.rack.ru + ru - 1}; rack is ${r.ru} RU.`, "Move it down or use a taller rack.", { rack: r.id, device: d.id }));
        if (!p && d.profileId) out.push(F("rack-spec", "unverified", `${d.label}: rack size unknown`, "No definition, so RU and depth are assumed 1 RU.", "Link a definition.", { rack: r.id, device: d.id, key: "rs" + d.id }));
      }
    }
    for (const pp of vals(file.patchPanels)) {
      if (!pp.deviceId) continue;
      const unmapped = (pp.connectors ?? []).filter((x2) => x2.mode !== "blank" && !(x2.front && x2.rear) && x2.mode !== "front-only");
      if (unmapped.length) out.push(F("pp-map", "warning", `${pp.code}: ${unmapped.length} connector(s) without front-to-rear mapping`, "A trace cannot pass through an unmapped connector.", "Open the patch panel designer and set the mapping.", { panel: pp.id }));
    }
    const byRoute = /* @__PURE__ */ new Map();
    for (const c of cables) if (c.route_id && c.redundancy) byRoute.set(c.route_id, [...byRoute.get(c.route_id) ?? [], c]);
    for (const [rid, cs] of byRoute) {
      const groups = /* @__PURE__ */ new Map();
      for (const c of cs) groups.set(c.redundancy.group, [...groups.get(c.redundancy.group) ?? [], c]);
      for (const [g, gc] of groups) if (new Set(gc.map((c) => c.redundancy.role)).size > 1) out.push(F("shared-route", "warning", `Main and backup of ${g} share one route`, gc.map((c) => c.cable_tag).join(", "), "Route the backup on a separate path.", { key: rid + g, cable: gc[0].id }));
    }
    for (const d of vals(file.devices)) {
      const refs = vals(file.ports).filter((p) => p.deviceId === d.id && p.dir !== "out" && /ref|genlock|sync/i.test(p.label));
      if (refs.length && !refs.some((p) => idx.has(p.id)) && vals(file.ports).some((p) => p.deviceId === d.id && idx.has(p.id))) out.push(F("ref", "info", `${d.label}: reference input not connected`, refs.map((p) => p.label).join(", "), "Connect reference, or note that it runs free.", { device: d.id, port: refs[0].id }));
    }
    const last = (file.engineering?.revisions ?? []).at(-1);
    if (last) {
      const changed = cables.filter((c) => (c.rev ?? 0) > last.no || !last.snapshot?.cables?.[c.id]).length;
      if (changed) out.push(F("outdated", "info", `${changed} connection(s) changed since revision ${last.no}`, "Issued documents no longer match the engineering data.", "Review the changes and issue a new revision.", { key: "rev" + last.no }));
    }
    const open = (file.engineering?.fieldChanges ?? []).filter((r) => r.status === "open");
    for (const r of open) out.push(F("field", "blocking", `Field report: ${r.type}`, `${r.cableId ? file.cables?.[r.cableId]?.cable_tag ?? "" : ""} ${r.note ?? ""}`.trim(), "Review in PM workspace and accept or reject.", { key: r.id, cable: r.cableId }));
    out.push(...findings(file, F));
    for (const x2 of xdFindings(file)) out.push(F(x2.rule, x2.sev, x2.title, x2.detail, x2.fix, x2.links));
    const order = Object.fromEntries(SEVERITIES.map((s, i) => [s, i]));
    return out.sort((a, b) => order[a.severity] - order[b.severity]);
  }
  function counts2(findings2) {
    const c = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
    for (const f of findings2) c[f.severity]++;
    return c;
  }

  // src/production/eng/ready.js
  var ready_exports = {};
  __export(ready_exports, {
    casesOnTrucks: () => casesOnTrucks,
    categories: () => categories,
    headline: () => headline,
    rackCode: () => rackCode
  });
  var STEP = (s) => ["PLANNED", "ASSIGNED", "PACKED", "PULLED", "PATCHED", "TESTED", "VERIFIED", "STRUCK", "RETURNED"].indexOf(s);
  var pct2 = (d, t) => t ? Math.round(d / t * 100) : null;
  var cat = (id, name, done, total, blockers, link, note) => ({ id, name, done, total, pct: pct2(done, total), na: !total, blockers: blockers.slice(0, 50), blockerCount: blockers.length, link, note });
  function casesOnTrucks(file) {
    const t = file.truck ?? {};
    const layouts = [t.layout ?? [], ...(t.fleet ?? []).map((x2) => x2.layout ?? [])];
    return new Set(layouts.flat().flatMap((l) => l.stack ?? []));
  }
  function categories(file, { planReadiness: planReadiness2 = null, findings: findings2 = null } = {}) {
    const F3 = findings2 ?? validate(file);
    const cables = vals(file.cables);
    const internal = cables.filter((c) => cableKind(file, c).kind === "internal");
    const external = cables.filter((c) => cableKind(file, c).kind === "external");
    const devices = vals(file.devices);
    const racked = devices.filter((d) => d.rack?.rackId);
    const cases = file.truck?.cases ?? [];
    const onTruck = casesOnTrucks(file);
    const out = [];
    const pr = planReadiness2 ?? { done: (file.plan ?? []).filter((s) => s.manualDone).length, total: (file.plan ?? []).length };
    out.push(cat("planning", "Planning", pr.done, pr.total, [], { tool: "planning", view: "build" }, "Plan checklist only"));
    const hard = F3.filter((f) => f.severity === "critical" || f.severity === "blocking");
    const objs = devices.length + cables.length;
    const badObjs = new Set(hard.map((f) => f.links.cable ?? f.links.device ?? f.links.rack ?? f.links.key));
    out.push(cat("engineering", "Engineering", Math.max(0, objs - badObjs.size), objs, hard.map((f) => ({ text: f.title, links: f.links, severity: f.severity })), { prod: "validation" }));
    const eq = vals(file.production?.equipment).filter((e) => !e.archived);
    const conf = eq.filter((e) => ["confirmed", "allocated", "packed", "pulled"].includes(e.status));
    out.push(cat("equipment", "Equipment availability", conf.length, eq.length, eq.filter((e) => !conf.includes(e)).map((e) => ({ text: `${e.name}: ${e.status ?? "unconfirmed"}`, links: { equipment: e.id } })), { prod: "equipment" }));
    const rackBad = new Set(F3.filter((f) => ["overlap", "overflow"].includes(f.rule)).map((f) => f.links.device));
    out.push(cat("racks", "Rack build", racked.filter((d) => !rackBad.has(d.id)).length, racked.length, racked.filter((d) => rackBad.has(d.id)).map((d) => ({ text: `${d.label}: position conflict`, links: { device: d.id, rack: d.rack.rackId } })), { prod: "rack" }));
    const complete = (c) => c.cable_type_model && lengthFt(c) != null && file.ports?.[c.source_port_id] && file.ports?.[c.destination_port_id];
    out.push(cat("internal", "Internal wiring", internal.filter(complete).length, internal.length, internal.filter((c) => !complete(c)).map((c) => ({ text: `${c.cable_tag}: ${!c.cable_type_model ? "no cable type" : lengthFt(c) == null ? "no length" : "missing end"}`, links: { cable: c.id } })), { prod: "wiring" }));
    const extDone = (c) => complete(c) && (c.case_id || c.loomId);
    out.push(cat("external", "External cabling", external.filter(extDone).length, external.length, external.filter((c) => !extDone(c)).map((c) => ({ text: `${c.cable_tag}: ${!complete(c) ? "type, length or end missing" : "no case or loom"}`, links: { cable: c.id } })), { prod: "cabling" }));
    const shopOk = (c) => c.verification?.status === "verified" || STEP(workflowState(c)) >= STEP("TESTED") || c.deployment_status === "TESTED";
    out.push(cat("shop", "Shop verification", cables.filter(shopOk).length, cables.length, cables.filter((c) => !shopOk(c)).map((c) => ({ text: `${c.cable_tag}: ${workflowState(c)}`, links: { cable: c.id } })), { prod: "crew" }));
    const packedCable = (c) => c.case_id || cableKind(file, c).kind === "internal";
    const packItems = cases.length + cables.length;
    const packDone = cases.filter((k) => onTruck.has(k.id)).length + cables.filter(packedCable).length;
    out.push(cat("packing", "Packing", packDone, packItems, [...cases.filter((k) => !onTruck.has(k.id)).map((k) => ({ text: `${k.label ?? k.name}: not on a truck`, links: { case: k.id } })), ...cables.filter((c) => !packedCable(c)).map((c) => ({ text: `${c.cable_tag}: no case`, links: { cable: c.id } }))], { tool: "truck", view: "pack" }));
    const revs = file.engineering?.revisions ?? [];
    const last = revs.at(-1);
    const pub = !!file.binder?.published;
    const fresh = last && !F3.some((f) => f.rule === "outdated");
    out.push(cat("crew", "Crew publication", (pub ? 1 : 0) + (fresh ? 1 : 0), 2, [...pub ? [] : [{ text: "Show binder not published", links: { tool: "binder" } }], ...fresh ? [] : [{ text: last ? `Changes since revision ${last.no} not issued` : "No engineering revision issued", links: { prod: "revisions" } }]], { prod: "revisions" }));
    const deployed = (c) => STEP(workflowState(c)) >= STEP("PATCHED");
    out.push(cat("venue", "Venue deployment", cables.filter(deployed).length, cables.length, [], { prod: "crew" }, "Patched, tested or verified on site"));
    const ver = (c) => c.verification?.status === "verified";
    out.push(cat("tech", "Technical verification", cables.filter(ver).length, cables.length, cables.filter((c) => c.verification?.status === "failed" || c.verification?.status === "changed").map((c) => ({ text: `${c.cable_tag}: ${c.verification.status}`, links: { cable: c.id } })), { prod: "crew" }));
    return out;
  }
  function headline(file, planReadiness2) {
    const cs = categories(file, { planReadiness: planReadiness2 });
    const byId = Object.fromEntries(cs.map((c) => [c.id, c]));
    const blockers = cs.find((c) => c.id === "engineering").blockerCount;
    return { planning: byId.planning.pct, engineering: byId.engineering.pct, blockers, categories: cs };
  }

  // src/production/eng/revisions.js
  var revisions_exports = {};
  __export(revisions_exports, {
    REV_KINDS: () => REV_KINDS,
    compare: () => compare,
    issue: () => issue,
    latest: () => latest,
    snapshot: () => snapshot
  });
  var REV_KINDS = { engineering: "Engineering", crew: "Crew (test publication)", shop: "Shop" };
  var slim = {
    cables: (c) => ({ tag: c.cable_tag, src: c.source_port_id, dst: c.destination_port_id, ft: c.length_feet ?? null, spec: c.cable_type_model ?? "", sig: c.signal_name ?? "", type: c.signal_type ?? c.signal_layer ?? "", loom: c.loomId ?? null, kase: c.case_id ?? null, route: c.route_id ?? null }),
    devices: (d) => ({ label: d.label, profileId: d.profileId ?? "", rack: d.rack ? `${d.rack.rackId}|${d.rack.ru}|${d.rack.side ?? "front"}` : null, links: (d.links ?? []).map((l) => `${l.a}>${l.b}:${l.kind}`).sort().join(",") }),
    ports: (p) => ({ label: p.label, deviceId: p.deviceId, dir: p.dir, connector: p.connector ?? "" }),
    racks: (r) => ({ name: r.name, code: rackCode(r), ru: r.ru }),
    patchPanels: (p) => ({ code: p.code ?? "", name: p.name ?? "", map: (p.connectors ?? []).map((x2) => `${x2.key}:${x2.front ?? ""}>${x2.rear ?? ""}:${x2.mode ?? ""}`).join(",") }),
    looms: (l) => ({ code: l.code, members: Object.values(l.members ?? {}).map((m) => m.ref?.id).filter(Boolean).sort().join(",") })
  };
  var COLS = Object.keys(slim);
  function snapshot(file) {
    const s = {};
    for (const k of COLS) s[k] = Object.fromEntries(vals(file[k]).map((x2) => [x2.id, slim[k](x2)]));
    return s;
  }
  function issue(file, { label: label2 = "", kind = "engineering", by = "", note = "" } = {}) {
    const e = eng(file);
    const no = (e.revisions.at(-1)?.no ?? 0) + 1;
    const snap = snapshot(file);
    const rev = { id: uid2(), no, label: label2 || `Rev ${no}`, kind, issuedAt: now2(), issuedBy: by, note, counts: Object.fromEntries(COLS.map((k) => [k, Object.keys(snap[k]).length])), snapshot: snap };
    e.revisions.push(rev);
    log2(file, "issue", `${rev.label} (${kind})`);
    return rev;
  }
  function compare(file, fromNo, toNo = null) {
    const revs = file.engineering?.revisions ?? [];
    const a = revs.find((r) => r.no === fromNo);
    if (!a) return null;
    const b = toNo == null ? { snapshot: snapshot(file) } : revs.find((r) => r.no === toNo);
    if (!b) return null;
    const out = {};
    let total = 0;
    for (const k of COLS) {
      const A3 = a.snapshot[k] ?? {};
      const B = b.snapshot[k] ?? {};
      const added = Object.keys(B).filter((id) => !A3[id]).map((id) => ({ id, now: B[id] }));
      const removed = Object.keys(A3).filter((id) => !B[id]).map((id) => ({ id, was: A3[id] }));
      const changed = [];
      for (const id of Object.keys(B)) {
        if (!A3[id]) continue;
        const fields = Object.keys(B[id]).filter((f) => JSON.stringify(A3[id][f]) !== JSON.stringify(B[id][f]));
        if (fields.length) changed.push({ id, fields, was: A3[id], now: B[id] });
      }
      out[k] = { added, removed, changed };
      total += added.length + removed.length + changed.length;
    }
    return { from: fromNo, to: toNo, total, ...out };
  }
  function latest(file) {
    return (file.engineering?.revisions ?? []).at(-1) ?? null;
  }

  // src/production/eng/repair.js
  var repair_exports = {};
  __export(repair_exports, {
    KNOWN_TRUCKS: () => KNOWN_TRUCKS,
    inspect: () => inspect,
    repair: () => repair
  });
  var KNOWN_TRUCKS = ["t53", "t26"];
  var OBJ = ["gearProfiles", "devices", "ports", "cables", "ledWalls", "racks", "patchPanels", "routes", "productionPatches", "packageSignals", "packageRoutes", "ledSystems", "quoteImports", "looms"];
  var ARR = ["plan", "people", "requests", "savedWalls", "commissioning", "attention", "issues", "templateInstances"];
  var isObj = (x2) => x2 !== null && typeof x2 === "object" && !Array.isArray(x2);
  function inspect(file) {
    const fixes = [];
    if (!isObj(file)) return fixes;
    if (!isObj(file.show)) fixes.push({ path: "show", fix: "missing show header" });
    for (const k of OBJ) if (!isObj(file[k])) fixes.push({ path: k, fix: file[k] === void 0 ? "missing" : "not an object" });
    for (const k of ARR) if (!Array.isArray(file[k])) fixes.push({ path: k, fix: file[k] === void 0 ? "missing" : "not a list" });
    if (!isObj(file.venue)) fixes.push({ path: "venue", fix: "missing" });
    else {
      if (!isObj(file.venue.zones)) fixes.push({ path: "venue.zones", fix: "missing" });
      if (!Array.isArray(file.venue.pieces)) fixes.push({ path: "venue.pieces", fix: "missing" });
    }
    if (!isObj(file.truck)) fixes.push({ path: "truck", fix: "missing" });
    else {
      if (!Array.isArray(file.truck.cases)) fixes.push({ path: "truck.cases", fix: "missing" });
      if (!Array.isArray(file.truck.layout)) fixes.push({ path: "truck.layout", fix: "missing" });
      if (!KNOWN_TRUCKS.includes(file.truck.truck)) fixes.push({ path: "truck.truck", fix: `unknown truck size "${file.truck.truck ?? ""}"`, value: file.truck.truck ?? null });
      (Array.isArray(file.truck.fleet) ? file.truck.fleet : []).forEach((t, i) => {
        if (t && typeof t === "object" && !KNOWN_TRUCKS.includes(t.truck)) fixes.push({ path: `truck.fleet.${i}.truck`, fix: `unknown truck size "${t.truck ?? ""}"`, value: t.truck ?? null });
      });
    }
    return fixes;
  }
  function repair(file, { at = (/* @__PURE__ */ new Date()).toISOString() } = {}) {
    const fixes = inspect(file);
    if (!fixes.length) return file;
    const f = { ...file };
    if (!isObj(f.show)) f.show = { id: "repaired-" + Date.now().toString(36), name: "Recovered show" };
    for (const k of OBJ) if (!isObj(f[k])) f[k] = {};
    for (const k of ARR) if (!Array.isArray(f[k])) f[k] = [];
    if (!isObj(f.venue)) f.venue = { template: "arena", zones: {}, pieces: [] };
    else f.venue = { ...f.venue, zones: isObj(f.venue.zones) ? f.venue.zones : {}, pieces: Array.isArray(f.venue.pieces) ? f.venue.pieces : [] };
    if (!isObj(f.truck)) f.truck = { trailerFt: 53, truck: "t53", strategy: "heavy", stackMatching: true, cases: [], layout: [] };
    else if (!KNOWN_TRUCKS.includes(f.truck.truck)) {
      f.truck = { ...f.truck, unknownTruck: f.truck.unknownTruck ?? f.truck.truck ?? null, truck: "t53" };
    }
    if (!Array.isArray(f.truck.cases)) f.truck = { ...f.truck, cases: [] };
    if (!Array.isArray(f.truck.layout)) f.truck = { ...f.truck, layout: [] };
    if (Array.isArray(f.truck.fleet) && f.truck.fleet.some((t) => t && !KNOWN_TRUCKS.includes(t.truck))) {
      f.truck = { ...f.truck, fleet: f.truck.fleet.map((t) => t && !KNOWN_TRUCKS.includes(t.truck) ? { ...t, unknownTruck: t.unknownTruck ?? t.truck ?? null, truck: "t53" } : t) };
    }
    const meta = isObj(f.appMeta) ? f.appMeta : {};
    const repairs = Array.isArray(meta.repairs) ? meta.repairs : [];
    f.appMeta = { ...meta, repairs: [...repairs, { at, fixes }].slice(-20) };
    return f;
  }

  // src/production/eng/migrate.js
  var migrate_exports2 = {};
  __export(migrate_exports2, {
    migrateEng: () => migrateEng,
    needsEngMigration: () => needsEngMigration,
    report: () => report
  });
  var needsEngMigration = (file) => !file?.engineering || (file.engineering.schemaVersion ?? 0) < ENG_SCHEMA;
  function report(file) {
    const cables = vals(file.cables);
    return {
      devices: vals(file.devices).length,
      ports: vals(file.ports).length,
      devicesWithoutPorts: countDevicesWithoutPorts(file).length,
      cables: cables.length,
      internal: cables.filter((c) => cableKind(file, c).kind === "internal").length,
      external: cables.filter((c) => cableKind(file, c).kind === "external").length,
      racks: vals(file.racks).length,
      patchPanels: vals(file.patchPanels).length,
      looms: vals(file.looms).length,
      cases: (file.truck?.cases ?? []).length
    };
  }
  function migrateEng(file) {
    if (!needsEngMigration(file)) return file;
    const e = { ...emptyEngineering(), ...file.engineering ?? {}, schemaVersion: ENG_SCHEMA };
    e.migration = { at: now2(), from: file.engineering?.schemaVersion ?? 0, report: report(file) };
    return { ...file, engineering: e };
  }

  // src/production/eng/patch.js
  var patch_exports = {};
  __export(patch_exports, {
    MODES: () => MODES,
    PRESETS: () => PRESETS,
    createPanel: () => createPanel,
    inspect: () => inspect2,
    mapRear: () => mapRear,
    rebuild: () => rebuild,
    removePanel: () => removePanel,
    swapRear: () => swapRear,
    updateConnector: () => updateConnector
  });
  var MODES = [
    ["thru", "Feedthrough (front \u2194 rear)"],
    ["crossed", "Mapped to another rear position"],
    ["breakout", "Breakout (one front \u2192 several rear)"],
    ["front-only", "Front only (no rear termination)"],
    ["blank", "Blank position"]
  ];
  var PRESETS = [
    { id: "bnc-16", name: "16 \xD7 BNC feedthrough (1 RU)", ru: 1, rows: 1, cols: 16, connector: "BNC" },
    { id: "bnc-32", name: "32 \xD7 BNC feedthrough (2 RU)", ru: 2, rows: 2, cols: 16, connector: "BNC" },
    { id: "hdbnc-48", name: "48 \xD7 HD-BNC (1 RU)", ru: 1, rows: 2, cols: 24, connector: "HD-BNC" },
    { id: "ethercon-12", name: "12 \xD7 etherCON (1 RU)", ru: 1, rows: 1, cols: 12, connector: "etherCON" },
    { id: "rj45-24", name: "24 \xD7 RJ45 (1 RU)", ru: 1, rows: 1, cols: 24, connector: "RJ45" },
    { id: "lc-24", name: "24 \xD7 LC duplex fiber (1 RU)", ru: 1, rows: 1, cols: 24, connector: "LC" },
    { id: "opticalcon-8", name: "8 \xD7 opticalCON DUO (1 RU)", ru: 1, rows: 1, cols: 8, connector: "opticalCON DUO" },
    { id: "xlr-16", name: "16 \xD7 XLR 3 (1 RU)", ru: 1, rows: 1, cols: 16, connector: "XLR 3" },
    { id: "custom", name: "Custom", ru: 1, rows: 1, cols: 8, connector: "BNC" }
  ];
  var ROW = (i) => String.fromCharCode(65 + i);
  var pad = (n) => String(n).padStart(2, "0");
  function ensureProfile(file, ru) {
    const id = `eng-patch-panel-${ru}u`;
    if (!file.gearProfiles[id]) file.gearProfiles[id] = { id, cat: "Patch panels", kind: "patch", name: `Patch panel ${ru} RU (designer)`, model: "", ru, width: 1, w: 0, lb: null, est: false, rows: [["Rack units", `${ru} RU`], ["Power", "0 W"]], notes: "Passive. Built in the patch panel designer; connectors and mapping are per panel.", ports: { ins: [], outs: [], net: [] } };
    return id;
  }
  function createPanel(file, { rackId, ru = 1, side = "front", at, name = "", rows = 1, cols = 16, connector = "BNC", signal = null, dept = "", color = "", code = "" }) {
    const rack = file.racks?.[rackId];
    if (!rack) return { error: "Pick a rack." };
    rows = Math.max(1, Math.min(8, +rows || 1));
    cols = Math.max(1, Math.min(48, +cols || 1));
    const conn = normConnector(connector) || "Custom";
    const rc = rackCode(rack);
    const pcode = code?.trim() || nextCode(file, "panel", { rack: rc });
    if (vals(file.patchPanels).some((p) => p.code === pcode)) return { error: `${pcode} already exists.` };
    const devId = uid2();
    const panelId = uid2();
    const pos = at ?? ru;
    file.devices[devId] = { id: devId, profileId: ensureProfile(file, ru), label: pcode, zone: rack.zone ?? "", rack: { rackId, ru: pos, side }, eng: { panelId }, links: [] };
    const connectors = [];
    let n = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        n++;
        const key2 = rows > 1 ? `${ROW(r)}${pad(c + 1)}` : pad(n);
        const front = uid2();
        const rear = uid2();
        const sig = signal ?? inferSignal("", conn);
        file.ports[front] = { id: front, deviceId: devId, label: `Front ${key2}`, dir: "bidi", connector: conn, side: "front", ...sig !== "UNASSIGNED" ? { signal: sig } : {} };
        file.ports[rear] = { id: rear, deviceId: devId, label: `Rear ${key2}`, dir: "bidi", connector: conn, side: "rear", ...sig !== "UNASSIGNED" ? { signal: sig } : {} };
        connectors.push({ key: key2, label: "", connector: conn, front, rear, mode: "thru", signal: sig, direction: "bidi", dept, color, spare: false });
      }
    }
    file.patchPanels[panelId] = {
      id: panelId,
      rackId,
      ru,
      at: pos,
      side,
      kind: "designer",
      name: name || `${rows * cols} \xD7 ${conn}`,
      code: pcode,
      rows: Array.from({ length: rows }, (_, i) => ROW(i)),
      cols,
      signal: signal ?? "",
      deviceId: devId,
      dept,
      color,
      connectors,
      ports: connectors.map((x2) => ({ key: x2.key, label: x2.label, system: "", status: "spare" }))
    };
    rebuild(file, panelId);
    log2(file, "panel", `${pcode} in ${rc}`);
    return { id: panelId, deviceId: devId, code: pcode };
  }
  function rebuild(file, panelId) {
    const p = file.patchPanels?.[panelId];
    const dev = p ? file.devices?.[p.deviceId] : null;
    if (!p || !dev) return;
    const links = [];
    for (const x2 of p.connectors ?? []) {
      if (x2.mode === "blank" || x2.mode === "front-only") continue;
      const rears = Array.isArray(x2.rear) ? x2.rear : x2.rear ? [x2.rear] : [];
      for (const r of rears) if (x2.front && r) links.push({ id: `${p.id}:${x2.key}:${r}`, a: x2.front, b: r, kind: x2.mode === "breakout" ? "split" : "passive", note: `${p.code} ${x2.key}` });
    }
    dev.links = links;
    const idx = cableIndex(file);
    const byKey = new Map((p.ports ?? []).map((q2) => [q2.key, q2]));
    p.ports = (p.connectors ?? []).map((x2) => {
      const prev = byKey.get(x2.key) ?? {};
      const used = idx.has(x2.front) || (Array.isArray(x2.rear) ? x2.rear : [x2.rear]).some((r) => r && idx.has(r));
      const status = prev.status === "fault" ? "fault" : x2.mode === "blank" ? "spare" : x2.spare ? "spare" : used ? "patched" : "spare";
      return { ...prev, key: x2.key, label: x2.label || prev.label || "", system: x2.dept || prev.system || "", status };
    });
  }
  function updateConnector(file, panelId, key2, patch) {
    const p = file.patchPanels?.[panelId];
    const x2 = p?.connectors?.find((c) => c.key === key2);
    if (!x2) return { error: "That connector no longer exists." };
    for (const k of ["label", "signal", "direction", "dept", "color", "spare", "format", "orientation"]) if (patch[k] !== void 0) x2[k] = patch[k];
    if (patch.connector !== void 0) {
      x2.connector = normConnector(patch.connector) || "Custom";
      for (const pid of [x2.front, ...Array.isArray(x2.rear) ? x2.rear : [x2.rear]]) if (pid && file.ports[pid]) file.ports[pid].connector = x2.connector;
    }
    if (patch.signal !== void 0) {
      for (const pid of [x2.front, ...Array.isArray(x2.rear) ? x2.rear : [x2.rear]]) if (pid && file.ports[pid]) file.ports[pid].signal = patch.signal;
    }
    if (patch.label !== void 0) {
      if (file.ports[x2.front]) file.ports[x2.front].name = patch.label;
    }
    if (patch.mode !== void 0) {
      if (!MODES.some(([m]) => m === patch.mode)) return { error: "Unknown mapping." };
      x2.mode = patch.mode;
    }
    rebuild(file, panelId);
    return { ok: true };
  }
  function mapRear(file, panelId, key2, rearKeys) {
    const p = file.patchPanels?.[panelId];
    const x2 = p?.connectors?.find((c) => c.key === key2);
    if (!x2) return { error: "That connector no longer exists." };
    for (const c of p.connectors) if (!c.ownRear && typeof c.rear === "string") c.ownRear = c.rear;
    const keys = Array.isArray(rearKeys) ? rearKeys : [rearKeys];
    const ports = keys.map((k) => p.connectors.find((c) => c.key === k)?.ownRear).filter(Boolean);
    if (!ports.length) return { error: "Pick a rear position." };
    for (const c of p.connectors) {
      if (c.key === key2) continue;
      const rs = Array.isArray(c.rear) ? c.rear : [c.rear];
      if (rs.some((r) => ports.includes(r))) return { error: `Rear ${keys.join(", ")} is already mapped from Front ${c.key}.` };
    }
    x2.rear = ports.length === 1 ? ports[0] : ports;
    x2.mode = ports.length > 1 ? "breakout" : keys[0] === key2 ? "thru" : "crossed";
    rebuild(file, panelId);
    return { ok: true };
  }
  function swapRear(file, panelId, keyA, keyB) {
    const p = file.patchPanels?.[panelId];
    const a = p?.connectors?.find((c) => c.key === keyA);
    const b = p?.connectors?.find((c) => c.key === keyB);
    if (!a || !b) return { error: "Pick two positions on this panel." };
    for (const c of p.connectors) if (!c.ownRear && typeof c.rear === "string") c.ownRear = c.rear;
    [a.rear, b.rear] = [b.rear, a.rear];
    for (const c of [a, b]) c.mode = Array.isArray(c.rear) ? "breakout" : c.rear === c.ownRear ? "thru" : "crossed";
    rebuild(file, panelId);
    return { ok: true };
  }
  function inspect2(file, panelId, key2, traceFn) {
    const p = file.patchPanels?.[panelId];
    const x2 = p?.connectors?.find((c) => c.key === key2);
    if (!x2) return null;
    const idx = cableIndex(file);
    const rears = Array.isArray(x2.rear) ? x2.rear : x2.rear ? [x2.rear] : [];
    const ext = idx.get(x2.front) ?? [];
    const int = rears.flatMap((r) => idx.get(r) ?? []);
    const t = traceFn ? traceFn(file, x2.front, { dir: "down" }) : null;
    return {
      id: `${p.code}-${x2.key}`,
      panel: p,
      connector: x2,
      position: `${rackCode(file.racks?.[p.rackId])} U${p.at} ${p.side} \xB7 ${x2.key}`,
      internal: int,
      external: ext,
      cableIds: [...int, ...ext].map((c) => c.cable_tag),
      finals: t ? t.paths.map((q2) => q2.endName) : [],
      test: [...int, ...ext].every((c) => c.verification?.status === "verified") && (int.length || ext.length) ? "verified" : [...int, ...ext].some((c) => c.verification?.status === "failed") ? "failed" : "untested"
    };
  }
  function removePanel(file, panelId, { confirm = false } = {}) {
    const p = file.patchPanels?.[panelId];
    if (!p) return { error: "That panel no longer exists." };
    const idx = cableIndex(file);
    const ports = vals(file.ports).filter((q2) => q2.deviceId === p.deviceId).map((q2) => q2.id);
    const cables = [...new Set(ports.flatMap((q2) => (idx.get(q2) ?? []).map((c) => c.cable_tag)))];
    if (cables.length && !confirm) return { needsConfirm: true, cables };
    if (cables.length) return { error: `Remove or re-patch ${cables.join(", ")} first.` };
    for (const q2 of ports) delete file.ports[q2];
    delete file.devices[p.deviceId];
    delete file.patchPanels[panelId];
    return { ok: true };
  }

  // src/production/eng/racks.js
  var racks_exports = {};
  __export(racks_exports, {
    RACK_SIZES: () => RACK_SIZES,
    addDevice: () => addDevice,
    applyRackTemplate: () => applyRackTemplate,
    createRack: () => createRack,
    duplicateDevice: () => duplicateDevice,
    firstFree: () => firstFree,
    fits: () => fits,
    moveInRack: () => moveInRack,
    occupancy: () => occupancy,
    rackPower: () => rackPower,
    rackToTemplate: () => rackToTemplate,
    rackWeight: () => rackWeight,
    replaceDevice: () => replaceDevice,
    span: () => span,
    unrack: () => unrack
  });
  var RACK_SIZES = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 30, 36, 42];
  function createRack(file, { name = "", ru = 12, zone = "videoWorld", caseProfile = "", code = "", depthIn = null, location: location2 = "" } = {}) {
    ru = Math.max(1, Math.min(60, +ru || 12));
    const c = code?.trim() || nextCode(file, "rack");
    if (vals(file.racks).some((r) => (r.code ?? rackCode(r)) === c)) return { error: `${c} already exists.` };
    const id = uid2();
    file.racks[id] = { id, code: c, name: name ? `${c} \xB7 ${name}` : c, ru, caseProfile, zone, ...depthIn ? { depthIn: +depthIn } : {}, ...location2 ? { location: location2 } : {} };
    log2(file, "rack", c);
    return { id, code: c };
  }
  function span(file, dev) {
    const p = profileOf(file, dev);
    return Math.max(1, Math.round(p?.ru ?? 1) || 1);
  }
  function occupancy(file, rackId) {
    const out = [];
    for (const d of vals(file.devices)) {
      if (d.rack?.rackId !== rackId) continue;
      const n = span(file, d);
      const depthFull = /full/i.test((profileOf(file, d)?.rows ?? []).find((r) => r[0] === "Depth")?.[1] ?? "");
      for (let u = d.rack.ru; u < d.rack.ru + n; u++) {
        out.push({ u, side: d.rack.side ?? "front", deviceId: d.id });
        if (depthFull) out.push({ u, side: (d.rack.side ?? "front") === "front" ? "rear" : "front", deviceId: d.id, depth: true });
      }
    }
    return out;
  }
  function fits(file, rackId, ru, n, side, ignoreId = null) {
    const r = file.racks?.[rackId];
    if (!r) return "That rack no longer exists.";
    if (ru < 1 || ru + n - 1 > r.ru) return `Needs U${ru}\u2013U${ru + n - 1}; ${rackCode(r)} is ${r.ru} RU.`;
    const occ = occupancy(file, rackId).filter((o) => o.deviceId !== ignoreId && o.side === side);
    const hit = occ.find((o) => o.u >= ru && o.u < ru + n);
    if (hit) return `U${hit.u} ${side} is taken by ${file.devices[hit.deviceId].label}${hit.depth ? " (full-depth unit)" : ""}.`;
    return null;
  }
  function firstFree(file, rackId, n, side = "front") {
    const r = file.racks?.[rackId];
    if (!r) return null;
    for (let u = r.ru - n + 1; u >= 1; u--) if (!fits(file, rackId, u, n, side)) return u;
    return null;
  }
  function addDevice(file, { profileId, profile = null, label: label2 = "", zone = "", rackId = null, ru = null, side = "front", config = null, venue = null }) {
    if (profile && !file.gearProfiles[profile.id]) file.gearProfiles[profile.id] = clone2(profile);
    const pid = profile?.id ?? profileId;
    const p = file.gearProfiles?.[pid];
    if (!p) return { error: "That equipment definition is not in this show\u2019s library." };
    const id = uid2();
    const base = label2?.trim() || p.name;
    let name = base;
    let i = 2;
    const names = new Set(vals(file.devices).map((d) => d.label));
    while (names.has(name)) name = `${base} ${i++}`;
    const dev = { id, profileId: pid, label: name, zone: zone || (rackId ? file.racks?.[rackId]?.zone ?? "" : "") };
    if (config) dev.config = config;
    if (venue) dev.venuePos = venue;
    file.devices[id] = dev;
    if (rackId && p.ru === 0) {
      delete file.devices[id];
      return { error: `${p.name} is not rack-mounted; add it without a rack, or place it in the venue.` };
    }
    if (rackId) {
      const n = span(file, dev);
      const at = ru ?? firstFree(file, rackId, n, side);
      const err = at == null ? `No free ${n} RU space in ${rackCode(file.racks[rackId])}.` : fits(file, rackId, at, n, side);
      if (err) {
        delete file.devices[id];
        return { error: err };
      }
      dev.rack = { rackId, ru: at, side };
    }
    ensureDevicePorts(file, id);
    log2(file, "device", name);
    return { id, label: name };
  }
  function moveInRack(file, deviceId, { rackId, ru, side }) {
    const d = file.devices?.[deviceId];
    if (!d) return { error: "That device is no longer in the show." };
    const target = rackId ?? d.rack?.rackId;
    const s = side ?? d.rack?.side ?? "front";
    const err = fits(file, target, ru, span(file, d), s, deviceId);
    if (err) return { error: err };
    d.rack = { rackId: target, ru, side: s };
    if (target && file.racks[target]?.zone) d.zone = file.racks[target].zone;
    return { ok: true };
  }
  function unrack(file, deviceId) {
    const d = file.devices?.[deviceId];
    if (!d) return { error: "That device is no longer in the show." };
    delete d.rack;
    return { ok: true };
  }
  function replaceDevice(file, deviceId, newProfileId) {
    const d = file.devices?.[deviceId];
    const np = file.gearProfiles?.[newProfileId];
    if (!d || !np) return { error: "Pick a device and a definition." };
    const idx = cableIndex(file);
    const old = portsOf(file, deviceId);
    const busy = old.filter((p) => idx.has(p.id));
    const probe = { gearProfiles: { x: np }, devices: { t: { id: "t", profileId: "x" } }, ports: {} };
    ensureDevicePorts(probe, "t");
    const newLabels = new Set(vals(probe.ports).map((p) => p.label));
    const lost = busy.filter((p) => !newLabels.has(p.label));
    if (lost.length) return { error: `${lost.map((p) => p.label).join(", ")} carry cables and do not exist on ${np.name}. Move those cables first.` };
    for (const p of old) if (!idx.has(p.id)) delete file.ports[p.id];
    d.profileId = newProfileId;
    const keep = new Set(portsOf(file, deviceId).map((p) => p.label));
    for (const p of vals(probe.ports)) {
      if (keep.has(p.label)) continue;
      const id = uid2();
      file.ports[id] = { ...p, id, deviceId };
    }
    return { ok: true };
  }
  function duplicateDevice(file, deviceId, { rackId = void 0 } = {}) {
    const d = file.devices?.[deviceId];
    if (!d) return { error: "That device is no longer in the show." };
    const r = addDevice(file, { profileId: d.profileId, label: d.label, zone: d.zone, rackId: rackId === void 0 ? d.rack?.rackId ?? null : rackId, side: d.rack?.side ?? "front", config: d.config ? clone2(d.config) : null });
    return r;
  }
  function rackWeight(file, rackId) {
    let lb = 0;
    let unknown = 0;
    for (const d of vals(file.devices)) {
      if (d.rack?.rackId !== rackId) continue;
      const p = profileOf(file, d);
      if (Number.isFinite(p?.lb)) lb += p.lb;
      else unknown++;
    }
    return { lb: Math.round(lb * 10) / 10, unknown };
  }
  function rackPower(file, rackId) {
    let w = 0;
    let unknown = 0;
    for (const d of vals(file.devices)) {
      if (d.rack?.rackId !== rackId) continue;
      const p = profileOf(file, d);
      if (Number.isFinite(p?.w)) w += p.w;
      else unknown++;
    }
    return { w, unknown };
  }
  function rackToTemplate(file, rackId, name) {
    const r = file.racks?.[rackId];
    if (!r) return null;
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === rackId);
    const devIds = new Set(devs.map((d) => d.id));
    const ports = vals(file.ports).filter((p) => devIds.has(p.deviceId));
    const portIds = new Set(ports.map((p) => p.id));
    const cables = vals(file.cables).filter((c) => portIds.has(c.source_port_id) && portIds.has(c.destination_port_id));
    const panels = vals(file.patchPanels).filter((p) => p.rackId === rackId);
    const profiles = Object.fromEntries([...new Set(devs.map((d) => d.profileId))].filter((p) => file.gearProfiles[p]).map((p) => [p, clone2(file.gearProfiles[p])]));
    return { id: uid2(), kind: "rack-template", name: name || r.name, savedAt: (/* @__PURE__ */ new Date()).toISOString(), rack: { ru: r.ru, caseProfile: r.caseProfile ?? "", zone: r.zone ?? "" }, profiles, devices: clone2(devs), ports: clone2(ports), cables: clone2(cables), panels: clone2(panels) };
  }
  function applyRackTemplate(file, tpl, { name = "", zone = "", map = /* @__PURE__ */ new Map(), origin = "" } = {}) {
    const made = createRack(file, { name: name || tpl.name.replace(/^R\d+\s*·\s*/, ""), ru: tpl.rack.ru, zone: zone || tpl.rack.zone, caseProfile: tpl.rack.caseProfile });
    if (made.error) return made;
    const nid = (old) => {
      if (!map.has(old)) map.set(old, uid2());
      return map.get(old);
    };
    for (const [pid, p] of Object.entries(tpl.profiles ?? {})) if (!file.gearProfiles[pid]) file.gearProfiles[pid] = clone2(p);
    const names = new Set(vals(file.devices).map((d) => d.label));
    for (const d of tpl.devices) {
      const id = nid(d.id);
      let label2 = d.label;
      if (names.has(label2)) label2 = `${made.code} ${label2}`;
      names.add(label2);
      file.devices[id] = { ...clone2(d), id, label: label2, ...origin ? { origin } : {}, rack: { ...d.rack, rackId: made.id }, links: (d.links ?? []).map((l) => ({ ...l, id: uid2(), a: nid(l.a), b: nid(l.b) })) };
    }
    for (const p of tpl.ports) file.ports[nid(p.id)] = { ...clone2(p), id: nid(p.id), deviceId: nid(p.deviceId) };
    for (const pp of tpl.panels) {
      const id = nid(pp.id);
      const code = pp.code ? `${made.code}-${pp.code.split("-").pop()}` : "";
      file.patchPanels[id] = { ...clone2(pp), id, rackId: made.id, code, deviceId: nid(pp.deviceId), connectors: (pp.connectors ?? []).map((x2) => ({ ...x2, front: x2.front ? nid(x2.front) : x2.front, rear: Array.isArray(x2.rear) ? x2.rear.map(nid) : x2.rear ? nid(x2.rear) : x2.rear, ...x2.ownRear ? { ownRear: nid(x2.ownRear) } : {} })) };
      if (file.devices[nid(pp.deviceId)]) {
        file.devices[nid(pp.deviceId)].label = code || file.devices[nid(pp.deviceId)].label;
        file.devices[nid(pp.deviceId)].eng = { panelId: id };
      }
    }
    for (const c of tpl.cables) {
      const code = nextCode(file, "internal", { rack: made.code });
      file.cables[nid(c.id)] = { ...clone2(c), id: nid(c.id), cable_tag: code, source_port_id: nid(c.source_port_id), destination_port_id: nid(c.destination_port_id), deployment_status: "PLANNED", workflow: void 0, verification: void 0, case_id: void 0, loomId: void 0, loom: void 0, origin: origin || `rack-template:${tpl.id}` };
      for (const k of ["workflow", "verification", "case_id", "loomId", "loom"]) delete file.cables[nid(c.id)][k];
    }
    return { id: made.id, code: made.code };
  }

  // src/production/eng/demo.js
  var demo_exports = {};
  __export(demo_exports, {
    DEMO_PROFILES: () => DEMO_PROFILES,
    buildDemo: () => buildDemo,
    completeDemo: () => completeDemo
  });

  // src/production/eng/cases.js
  var cases_exports = {};
  __export(cases_exports, {
    CADDY: () => CADDY,
    createCase: () => createCase,
    deleteCase: () => deleteCase,
    inventory: () => inventory,
    packCsv: () => packCsv,
    packSummary: () => packSummary,
    placementOf: () => placementOf,
    setCableCase: () => setCableCase,
    syncLoomFields: () => syncLoomFields
  });
  var CADDY = { d: 44.75, w: 29.75, h: 31.25, lb: 177, label: "OMEGA CADDY", maxStack: 2 };
  function placementOf(f, caseId) {
    const t = f.truck ?? {};
    const trucks = [{ name: t.name ?? "Truck 1", layout: t.layout ?? [] }, ...(t.fleet ?? []).map((x2, i) => ({ name: x2.name ?? `Truck ${i + 2}`, layout: x2.layout ?? [] }))];
    for (const [ti, tr] of trucks.entries()) {
      const i = tr.layout.findIndex((s) => (s.stack ?? []).includes(caseId));
      if (i >= 0) return { truck: ti + 1, truckName: tr.name, stack: i + 1, level: tr.layout[i].stack.indexOf(caseId) + 1 };
    }
    return null;
  }
  function createCase(f, { name, code = "", dept = "video", d, w, h: h2, lb = null, useCaddy = false, note = "" } = {}) {
    var _a;
    const dims = useCaddy ? CADDY : { d: +d, w: +w, h: +h2, lb: lb === "" || lb == null ? null : +lb };
    if (![dims.d, dims.w, dims.h].every((v) => Number.isFinite(v) && v > 0)) return { error: "Enter the case size (W \xD7 D \xD7 H in inches) so the truck pack can place it, or use the caddy size." };
    if (!String(name ?? "").trim()) return { error: "A case needs a name." };
    f.truck ?? (f.truck = { cases: [], layout: [] });
    (_a = f.truck).cases ?? (_a.cases = []);
    const c = String(code).trim() || nextCode(f, "case");
    if (f.truck.cases.some((k) => (k.code ?? "").toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another case.` };
    const id = uid2();
    f.truck.cases.push({ id, code: c, dept, name: String(name).trim(), kind: "case", d: dims.d, w: dims.w, h: dims.h, lb: dims.lb ?? null, label: c, maxStack: useCaddy ? CADDY.maxStack : 2, contents: [], origin: "eng", ...note ? { note } : {} });
    log2(f, "case", `New case ${c} \xB7 ${name}${useCaddy ? " (caddy size)" : ""}`);
    return { id, code: c };
  }
  function setCableCase(f, cableIds, caseId) {
    if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: "That case is no longer in the show." };
    const changed = [];
    const skipped = [];
    for (const id of expandXd(f, cableIds)) {
      const c = f.cables[id];
      const L = loomOfCable(f, id);
      if (L) {
        skipped.push({ id, tag: c.cable_tag, why: `in loom ${L.code}; set the loom's case` });
        continue;
      }
      if ((c.case_id ?? null) === (caseId || null)) continue;
      if (caseId) c.case_id = caseId;
      else delete c.case_id;
      c.updated_at = (/* @__PURE__ */ new Date()).toISOString();
      changed.push(id);
    }
    if (changed.length) log2(f, "case", `${changed.length} cable(s) ${caseId ? `into ${caseLabel(f, caseId)}` : "taken out of their case"}`);
    return { changed, skipped };
  }
  function deleteCase(f, caseId) {
    const k = (f.truck?.cases ?? []).find((x2) => x2.id === caseId);
    if (!k) return { ok: true };
    if (k.origin !== "eng") return { error: `${caseLabel(f, caseId)} belongs to the Truck pack; remove it there.` };
    if (placementOf(f, caseId)) return { error: `${caseLabel(f, caseId)} is on a truck; take it off in Truck pack first.` };
    const used = vals(f.cables).some((c) => c.case_id === caseId) || vals(f.looms).some((L) => L.caseId === caseId);
    if (used) return { error: `${caseLabel(f, caseId)} still has cables or looms in it.` };
    f.truck.cases = f.truck.cases.filter((x2) => x2.id !== caseId);
    log2(f, "case", `Deleted empty case ${k.code ?? k.name}`);
    return { ok: true };
  }
  function inventory(f) {
    const cases = (f.truck?.cases ?? []).map((k) => ({ id: k.id, label: caseLabel(f, k.id), name: k.name, code: k.code ?? null, dept: k.dept ?? "", size: [k.w, k.d, k.h], lb: k.lb ?? null, eng: k.origin === "eng", caddy: k.caddy ?? null, place: placementOf(f, k.id), looms: [], cables: [] }));
    const byId = new Map(cases.map((k) => [k.id, k]));
    for (const L of vals(f.looms)) if (L.caseId && byId.has(L.caseId)) byId.get(L.caseId).looms.push({ id: L.id, code: L.code, name: L.name });
    const loose = [];
    const orphans = [];
    for (const c of vals(f.cables)) {
      const kind = cableKind(f, c);
      if (c.case_id && byId.has(c.case_id)) byId.get(c.case_id).cables.push({ id: c.id, tag: c.cable_tag, loom: c.loomId ? f.looms?.[c.loomId]?.code ?? null : null });
      else if (c.case_id) orphans.push({ id: c.id, tag: c.cable_tag });
      else if (kind.kind === "external") loose.push({ id: c.id, tag: c.cable_tag, loom: c.loomId ? f.looms?.[c.loomId]?.code ?? null : null });
    }
    const racks = vals(f.racks).map((r) => ({ id: r.id, code: rackCode(r), name: r.name, place: null }));
    const sortTag2 = (a, b) => String(a.tag).localeCompare(String(b.tag), void 0, { numeric: true });
    for (const k of cases) k.cables.sort(sortTag2);
    loose.sort(sortTag2);
    return { cases, loose, orphans, racks };
  }
  function packSummary(f) {
    const inv = inventory(f);
    const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === "external");
    return {
      cases: inv.cases.length,
      placed: inv.cases.filter((k) => k.place).length,
      empty: inv.cases.filter((k) => !k.looms.length && !k.cables.length && k.eng).length,
      external: ext.length,
      inCase: ext.filter((c) => c.case_id).length,
      loose: inv.loose.length,
      looms: vals(f.looms).length,
      loomsNoCase: vals(f.looms).filter((L) => !L.caseId).length,
      orphans: inv.orphans.length
    };
  }
  function packCsv(f) {
    const inv = inventory(f);
    const esc = (v) => /[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? "");
    const lines = [["Case", "Truck", "Stack", "Level", "Loom", "Cable", "Length ft", "Type"].join(",")];
    const pl = (k) => k.place ? [k.place.truckName, k.place.stack, k.place.level] : ["not on a truck", "", ""];
    for (const k of inv.cases) {
      if (!k.cables.length && !k.looms.length) lines.push([k.label, ...pl(k), "", "(empty)", "", ""].map(esc).join(","));
      for (const c of k.cables) lines.push([k.label, ...pl(k), c.loom ?? "", c.tag, f.cables[c.id].length_feet ?? "", f.cables[c.id].cable_type_model ?? ""].map(esc).join(","));
    }
    for (const c of inv.loose) lines.push(["(no case)", "", "", "", c.loom ?? "", c.tag, f.cables[c.id].length_feet ?? "", f.cables[c.id].cable_type_model ?? ""].map(esc).join(","));
    return lines.join("\n");
  }

  // src/production/eng/demo.js
  var G = (id, cat2, kind, name, ru, ports) => ({ id: `demo-${id}`, cat: cat2, kind, name: `${name} (generic demo)`, model: "generic", ru, width: 1, w: null, lb: null, est: true, rows: [["Rack units", ru ? `${ru} RU` : "Not rack-mounted"]], notes: "Generic demonstration definition. Not a real product; weight and power intentionally blank.", ports });
  var DEMO_PROFILES = [
    G("server", "Media servers", "server", "Media server", 2, { ins: ["Ref In \xB7 BNC", "LTC In \xB7 XLR 3"], outs: ["OUT 1 \xB7 BNC", "OUT 2 \xB7 BNC", "OUT 3 \xB7 BNC", "OUT 4 \xB7 BNC"], net: ["NIC 1 \xB7 RJ45", "NIC 2 \xB7 RJ45"] }),
    G("switcher", "Switchers", "switcher", "Production switcher", 2, { ins: Array.from({ length: 12 }, (_, i) => `Input ${String(i + 1).padStart(2, "0")} \xB7 BNC`).concat(["Ref In \xB7 BNC"]), outs: ["PGM 1 \xB7 BNC", "PGM 2 \xB7 BNC", "AUX 1 \xB7 BNC", "AUX 2 \xB7 BNC", "AUX 3 \xB7 BNC"], net: ["Control \xB7 RJ45"] }),
    G("netswitch", "Networking", "switch", "Network switch 24 port", 1, { net: Array.from({ length: 24 }, (_, i) => `Port ${String(i + 1).padStart(2, "0")} \xB7 RJ45`) }),
    G("syncgen", "Reference and timing", "sync", "Sync generator", 1, { ins: [], outs: ["BB 1 \xB7 BNC", "BB 2 \xB7 BNC", "Tri 1 \xB7 BNC", "Tri 2 \xB7 BNC", "LTC 1 \xB7 XLR 3"], net: ["MGMT \xB7 RJ45"] }),
    G("ledproc", "LED processing", "ledproc", "LED processor", 2, { ins: ["SDI In 1 \xB7 BNC", "SDI In 2 \xB7 BNC", "Ref In \xB7 BNC"], outs: ["Data A \xB7 etherCON", "Data B \xB7 etherCON", "Data C \xB7 etherCON", "Data D \xB7 etherCON"], net: ["MGMT \xB7 RJ45"] }),
    G("ccu", "PPU systems", "ccu", "Camera CCU", 2, { ins: ["Camera \xB7 SMPTE 311", "Ref In \xB7 BNC", "Return \xB7 BNC"], outs: ["SDI 1 \xB7 BNC", "SDI 2 \xB7 BNC"], net: ["Control \xB7 RJ45"] }),
    G("camera", "Cameras", "camera", "Camera head", 0, { ins: [], outs: [], net: ["SMPTE \xB7 SMPTE 311"] }),
    G("screen", "LED screens", "screen", "LED screen input", 0, { ins: ["Data A \xB7 etherCON", "Data B \xB7 etherCON", "Data C \xB7 etherCON", "Data D \xB7 etherCON"], outs: [], net: [] }),
    G("xd", "LED processing", "xd", "LED data distribution XD", 0, { ins: ["Fiber In \xB7 opticalCON DUO"], outs: ["Out 1 \xB7 etherCON", "Out 2 \xB7 etherCON", "Out 3 \xB7 etherCON", "Out 4 \xB7 etherCON"], net: [] }),
    G("tiles", "LED screens", "screen", "LED tile chains", 0, { ins: ["Chain 1 \xB7 etherCON", "Chain 2 \xB7 etherCON", "Chain 3 \xB7 etherCON", "Chain 4 \xB7 etherCON"], outs: [], net: [] })
  ];
  function buildDemo(file, { full = true } = {}) {
    eng(file);
    for (const p of DEMO_PROFILES) file.gearProfiles[p.id] = JSON.parse(JSON.stringify(p));
    const ids = {};
    const r1 = createRack(file, { name: "PLAYBACK", ru: 12, zone: "foh" });
    const r2 = createRack(file, { name: "PPU / SWITCHING", ru: 16, zone: "videoWorld" });
    const r32 = createRack(file, { name: "LED PROCESSING", ru: 8, zone: "videoWorld" });
    ids.racks = { r1: r1.id, r2: r2.id, r3: r32.id };
    const dev = (profileId, label2, rackId, ru) => addDevice(file, { profileId, label: label2, rackId, ru }).id;
    ids.serverA = dev("demo-server", "Server A", r1.id, 10);
    ids.serverB = dev("demo-server", "Server B", r1.id, 8);
    ids.net1 = dev("demo-netswitch", "R01 Network", r1.id, 6);
    const pp1 = createPanel(file, { rackId: r1.id, ru: 1, at: 12, rows: 1, cols: 16, connector: "BNC", name: "Playback outputs" });
    ids.pp1 = pp1.id;
    ids.switcher = dev("demo-switcher", "Switcher", r2.id, 14);
    ids.sync = dev("demo-syncgen", "Sync Gen", r2.id, 12);
    ids.ccu = dev("demo-ccu", "CCU 1", r2.id, 10);
    ids.net2 = dev("demo-netswitch", "R02 Network", r2.id, 8);
    const pp2 = createPanel(file, { rackId: r2.id, ru: 1, at: 16, rows: 1, cols: 16, connector: "BNC", name: "Playback inputs" });
    ids.pp2 = pp2.id;
    ids.proc = dev("demo-ledproc", "LED Proc Main", r32.id, 7);
    ids.procB = dev("demo-ledproc", "LED Proc Backup", r32.id, 5);
    ids.cam1 = addDevice(file, { profileId: "demo-camera", label: "CAM 1", zone: "foh" }).id;
    ids.main = addDevice(file, { profileId: "demo-screen", label: "MAIN LED", zone: "upstage" }).id;
    ids.imagL = addDevice(file, { profileId: "demo-screen", label: "IMAG SL", zone: "stageLeft" }).id;
    ids.imagR = addDevice(file, { profileId: "demo-screen", label: "IMAG SR", zone: "stageRight" }).id;
    const P2 = (devId, label2) => Object.values(file.ports).find((p) => p.deviceId === devId && p.label === label2)?.id;
    const panelPort = (panelId, side, key2) => {
      const x2 = file.patchPanels[panelId].connectors.find((c2) => c2.key === key2);
      return side === "front" ? x2.front : x2.rear;
    };
    ids.P = P2;
    const c = (from, to, spec, lengthM, signalName) => {
      const r = connect(file, { from, to, spec, lengthM, signalName });
      if (r.error) throw new Error(r.error);
      return r.id;
    };
    ids.cA1 = c(P2(ids.serverA, "OUT 1"), panelPort(pp1.id, "rear", "01"), "3G-SDI coax", 1, "PLAYBACK MAIN");
    ids.cB1 = c(P2(ids.serverB, "OUT 1"), panelPort(pp1.id, "rear", "02"), "3G-SDI coax", 1, "PLAYBACK BACKUP");
    ids.cNA = c(P2(ids.serverA, "NIC 1"), P2(ids.net1, "Port 01"), "Cat6", 0.5, "SERVER A NET");
    ids.cNB = c(P2(ids.serverB, "NIC 1"), P2(ids.net1, "Port 02"), "Cat6", 0.5, "SERVER B NET");
    ids.cS5 = c(panelPort(pp2.id, "rear", "01"), P2(ids.switcher, "Input 05"), "3G-SDI coax", 1, "PLAYBACK MAIN");
    ids.cS6 = c(panelPort(pp2.id, "rear", "02"), P2(ids.switcher, "Input 06"), "3G-SDI coax", 1, "PLAYBACK BACKUP");
    ids.cRef = c(P2(ids.sync, "Tri 1"), P2(ids.switcher, "Ref In"), "3G-SDI coax", 1, "REF TRI 1");
    ids.cCcu = c(P2(ids.ccu, "SDI 1"), P2(ids.switcher, "Input 01"), "3G-SDI coax", 1, "CAM 1");
    ids.x1 = c(panelPort(pp1.id, "front", "01"), panelPort(pp2.id, "front", "01"), "3G-SDI coax", 15, "PLAYBACK MAIN");
    ids.x2 = c(panelPort(pp1.id, "front", "02"), panelPort(pp2.id, "front", "02"), "3G-SDI coax", 20, "PLAYBACK BACKUP");
    ids.x3 = c(P2(ids.switcher, "PGM 1"), P2(ids.proc, "SDI In 1"), "3G-SDI coax", 10, "PGM MAIN");
    ids.x4 = c(P2(ids.switcher, "PGM 2"), P2(ids.procB, "SDI In 1"), "3G-SDI coax", 10, "PGM BACKUP");
    ids.x5 = c(P2(ids.proc, "Data A"), P2(ids.main, "Data A"), "etherCON Cat6", 50, "MAIN DATA A");
    ids.x6 = c(P2(ids.procB, "Data A"), P2(ids.main, "Data B"), "etherCON Cat6", 50, "MAIN DATA B");
    ids.x7 = c(P2(ids.proc, "Data B"), P2(ids.imagL, "Data A"), "etherCON Cat6", 60, "IMAG SL DATA");
    ids.x8 = c(P2(ids.proc, "Data C"), P2(ids.imagR, "Data A"), "etherCON Cat6", 60, "IMAG SR DATA");
    ids.x9 = c(P2(ids.cam1, "SMPTE"), P2(ids.ccu, "Camera"), "SMPTE 311 hybrid fiber", 100, "CAM 1");
    ids.x10 = c(P2(ids.sync, "Tri 2"), P2(ids.proc, "Ref In"), "3G-SDI coax", 10, "REF TRI 2");
    ids.x11 = c(P2(ids.net1, "Port 24"), P2(ids.net2, "Port 24"), "Cat6", 30, "NETWORK TRUNK");
    ids.xd = addDevice(file, { profileId: "demo-xd", label: "XD 1", zone: "upstage" }).id;
    ids.tiles = addDevice(file, { profileId: "demo-tiles", label: "MAIN LED TILES", zone: "upstage" }).id;
    ids.xdRuns = [1, 2, 3, 4].map((n) => c(P2(ids.xd, `Out ${n}`), P2(ids.tiles, `Chain ${n}`), "etherCON Cat6", 3, `MAIN CHAIN ${n}`));
    file.routes[P2(ids.switcher, "PGM 1")] = P2(ids.switcher, "Input 05");
    if (full) completeDemo(file, ids);
    return ids;
  }
  function completeDemo(file, ids) {
    const must = (r) => {
      if (r?.error) throw new Error(r.error);
      return r;
    };
    const caddy1 = must(createCase(file, { name: "Upstage cable caddy", useCaddy: true }));
    const caddy2 = must(createCase(file, { name: "FOH cable caddy", useCaddy: true }));
    const spare = must(createCase(file, { name: "Spare cable trunk (demo size)", d: 30, w: 22, h: 24, note: "Generic demo size, not a real case." }));
    ids.cases = { upstage: caddy1.id, foh: caddy2.id, spare: spare.id };
    ids.loomXd = must(createLoom(file, { name: "XD 1 data", cableIds: ids.xdRuns, caseId: caddy1.id })).id;
    ids.loomTie = must(createLoom(file, { name: "FOH tie lines", cableIds: [ids.x1, ids.x2, ids.x11], caseId: caddy2.id })).id;
    must(setCableCase(file, [ids.x5, ids.x6, ids.x7, ids.x8], caddy1.id));
    must(setCableCase(file, [ids.x9], spare.id));
    file.engineering.demoFull = true;
    return ids;
  }

  // src/production/eng/autopatch.js
  var autopatch_exports = {};
  __export(autopatch_exports, {
    cableKind: () => cableKind,
    commitPlan: () => commitPlan,
    freeConnectors: () => freeConnectors,
    propose: () => propose
  });
  var natural = (a, b) => a.label.localeCompare(b.label, void 0, { numeric: true });
  function freeConnectors(file, rackId, signal, want) {
    const idx = cableIndex(file);
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === rackId);
    const panel = [];
    const direct = [];
    for (const d of devs) {
      for (const p of vals(file.ports).filter((x2) => x2.deviceId === d.id)) {
        if (idx.has(p.id)) continue;
        if (signal && portSignal(p) !== signal) continue;
        if (d.eng?.panelId) {
          if (p.side !== "front") continue;
          const pp = file.patchPanels[d.eng.panelId];
          const x2 = pp?.connectors?.find((c) => c.front === p.id);
          if (!x2 || x2.mode === "blank" || x2.spare) continue;
          const rears = Array.isArray(x2.rear) ? x2.rear : x2.rear ? [x2.rear] : [];
          const behind = rears.flatMap((r) => idx.get(r) ?? []);
          panel.push({ port: p, behind });
        } else if (want === "out" ? p.dir !== "in" : p.dir !== "out") direct.push({ port: p, behind: [] });
      }
    }
    panel.sort((a, b) => natural(a.port, b.port));
    direct.sort((a, b) => natural(a.port, b.port));
    panel.sort((a, b) => (b.behind.length > 0) - (a.behind.length > 0));
    return [...panel, ...direct];
  }
  function propose(file, { srcRack, dstRack, signal = null, reserveSpares = 0 }) {
    const notes = [];
    if (!srcRack || !dstRack || srcRack === dstRack) return { pairs: [], notes: ["Pick two different systems."] };
    const A3 = freeConnectors(file, srcRack, signal, "out");
    const B = freeConnectors(file, dstRack, signal, "in");
    const usableA = A3.slice(0, Math.max(0, A3.length - reserveSpares));
    const usableB = B.slice(0, Math.max(0, B.length - reserveSpares));
    const n = Math.min(usableA.length, usableB.length);
    if (!A3.length) notes.push("No free connectors of that signal type on the source.");
    if (!B.length) notes.push("No free connectors of that signal type on the destination.");
    if (usableA.length !== usableB.length) notes.push(`Source has ${usableA.length} usable, destination ${usableB.length}: ${Math.abs(usableA.length - usableB.length)} left unpatched.`);
    const pairs = [];
    for (let i = 0; i < n; i++) {
      const sigName = usableA[i].behind.map((c) => c.signal_name).find(Boolean) ?? "";
      pairs.push({ from: usableA[i].port.id, to: usableB[i].port.id, signalName: sigName });
    }
    return { pairs, notes, reserved: Math.min(reserveSpares, A3.length) };
  }
  function commitPlan(file, plan, { spec = "", lengthM = null } = {}) {
    const made = [];
    const skipped = [];
    for (const p of plan.pairs) {
      const r = connect(file, { from: p.from, to: p.to, spec, lengthM, signalName: p.signalName, origin: "eng:autopatch" });
      if (r.error) skipped.push(r.error);
      else made.push(r.id);
    }
    return { made, skipped };
  }

  // src/production/eng/files.js
  var files_exports = {};
  __export(files_exports, {
    csv: () => csv2,
    xlsx: () => xlsx,
    xmlEsc: () => xmlEsc,
    zip: () => zip
  });
  function csv2(rows) {
    const esc = (v) => {
      const s = v == null ? "" : String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return rows.map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n";
  }
  var CRC = null;
  function crc32(u8) {
    if (!CRC) {
      CRC = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c2 = n;
        for (let k = 0; k < 8; k++) c2 = c2 & 1 ? 3988292384 ^ c2 >>> 1 : c2 >>> 1;
        CRC[n] = c2 >>> 0;
      }
    }
    let c = 4294967295;
    for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  function zip(files, date = /* @__PURE__ */ new Date()) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let off = 0;
    const dt = date.getFullYear() - 1980 << 9 | date.getMonth() + 1 << 5 | date.getDate();
    const tm = date.getHours() << 11 | date.getMinutes() << 5 | date.getSeconds() >> 1;
    for (const { name, data } of files) {
      const nm = enc.encode(name);
      const u = typeof data === "string" ? enc.encode(data) : data;
      const crc = crc32(u);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 67324752, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 2048, true);
      lh.setUint16(8, 0, true);
      lh.setUint16(10, tm, true);
      lh.setUint16(12, dt, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, u.length, true);
      lh.setUint32(22, u.length, true);
      lh.setUint16(26, nm.length, true);
      lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nm, u);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 33639248, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 2048, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, tm, true);
      ch.setUint16(14, dt, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, u.length, true);
      ch.setUint32(24, u.length, true);
      ch.setUint16(28, nm.length, true);
      ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + u.length;
    }
    const cenSize = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 101010256, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, cenSize, true);
    end.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(end.buffer)];
    const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
    let p = 0;
    for (const a of all) {
      out.set(a, p);
      p += a.length;
    }
    return out;
  }
  var x = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  var xmlEsc = x;
  function colName(i) {
    let s = "";
    i++;
    while (i) {
      const m = (i - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      i = Math.floor((i - 1) / 26);
    }
    return s;
  }
  function xlsx(sheets) {
    const safe = sheets.map((s, i) => ({ ...s, name: (s.name || `Sheet${i + 1}`).replace(/[\\/?*[\]:]/g, " ").slice(0, 31) }));
    const sheetXml = (rows) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>` + rows.map((r, ri) => `<row r="${ri + 1}">` + r.map((v, ci) => {
      const ref = colName(ci) + (ri + 1);
      if (v == null || v === "") return "";
      if (typeof v === "number" && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
      return `<c r="${ref}" t="inlineStr"${ri === 0 ? ' s="1"' : ""}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    }).join("") + "</row>").join("") + `</sheetData></worksheet>`;
    const files = [
      { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${safe.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>` },
      { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { name: "xl/workbook.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${safe.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>` },
      { name: "xl/_rels/workbook.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${safe.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${safe.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
      { name: "xl/styles.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>` },
      ...safe.map((s, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s.rows) }))
    ];
    return zip(files);
  }

  // src/production/eng/docs.js
  var docs_exports = {};
  __export(docs_exports, {
    cableKind: () => cableKind,
    cableLabel: () => cableLabel,
    cableRows: () => cableRows,
    docMeta: () => docMeta,
    ftToM: () => ftToM,
    htmlDoc: () => htmlDoc,
    inventoryRows: () => inventoryRows,
    labelRows: () => labelRows,
    networkRows: () => networkRows,
    panelRows: () => panelRows,
    panelStrip: () => panelStrip,
    panelSvg: () => panelSvg,
    portsOf: () => portsOf,
    rackPackage: () => rackPackage,
    rackSvg: () => rackSvg,
    rackWorkbookSheets: () => rackWorkbookSheets,
    tapeRows: () => tapeRows
  });

  // src/production/eng/cablephys.js
  var cablephys_exports = {};
  __export(cablephys_exports, {
    FLOOR_IN: () => FLOOR_IN,
    LANE_IN: () => LANE_IN,
    MAX_SLACK_IN: () => MAX_SLACK_IN,
    RACK_W_IN: () => RACK_W_IN,
    RAIL_IN: () => RAIL_IN,
    RU_IN: () => RU_IN,
    STOCK_M: () => STOCK_M,
    TAPES: () => TAPES,
    TAPE_BY_ID: () => TAPE_BY_ID,
    cableDiameter: () => cableDiameter,
    catenary: () => catenary,
    deviceJacks: () => deviceJacks,
    dress: () => dress,
    glyphOf: () => glyphOf,
    hang: () => hang,
    jackSide: () => jackSide,
    landing: () => landing,
    makeRope: () => makeRope,
    pointAt: () => pointAt,
    polyLength: () => polyLength,
    portSignal: () => portSignal,
    rackFace: () => rackFace,
    reach: () => reach,
    roundCorners: () => roundCorners,
    setJack: () => setJack,
    smoothPath: () => smoothPath,
    stepRope: () => stepRope,
    suggestLengthM: () => suggestLengthM,
    suggestSpec: () => suggestSpec
  });
  var RU_IN = 1.75;
  var RACK_W_IN = 19;
  var RAIL_IN = 0.625;
  var LANE_IN = 1.6;
  var FLOOR_IN = 3.2;
  var MAX_SLACK_IN = 16;
  var GLYPH = {
    BNC: [0.62, 0.62, 0.24],
    "HD-BNC": [0.42, 0.42, 0.16],
    "Mini BNC": [0.36, 0.36, 0.13],
    "XLR 3": [0.95, 0.95, 0.25],
    "XLR 5": [0.95, 0.95, 0.28],
    RJ45: [0.62, 0.55, 0.24],
    etherCON: [0.95, 0.95, 0.27],
    "opticalCON DUO": [1, 1, 0.22],
    "opticalCON QUAD": [1, 1, 0.26],
    LC: [0.55, 0.32, 0.12],
    SC: [0.62, 0.42, 0.12],
    ST: [0.42, 0.42, 0.12],
    MPO: [0.6, 0.28, 0.14],
    "SMPTE 311": [1.15, 1.15, 0.36],
    HDMI: [0.62, 0.3, 0.28],
    DisplayPort: [0.62, 0.32, 0.26],
    USB: [0.5, 0.25, 0.18],
    "D-sub": [1.25, 0.5, 0.3],
    Multipin: [1.3, 1.3, 0.55],
    "powerCON TRUE1": [1.1, 1.1, 0.38],
    powerCON: [1.1, 1.1, 0.36],
    Socapex: [1.75, 1.75, 0.85],
    "IEC C13": [0.95, 0.7, 0.3],
    "IEC C14": [0.95, 0.7, 0.3],
    Edison: [1, 1, 0.33],
    Camlock: [1.3, 1.3, 0.75],
    Custom: [0.55, 0.55, 0.22]
  };
  function glyphOf(connector) {
    const c = normConnector(connector) || "Custom";
    const g = GLYPH[c] ?? GLYPH.Custom;
    return { family: GLYPH[c] ? c : "Custom", w: g[0], h: g[1], dia: g[2] };
  }
  var GROUP_ORDER = ["SMPTE 311", "BNC", "HD-BNC", "Mini BNC", "opticalCON DUO", "opticalCON QUAD", "LC", "SC", "ST", "MPO", "HDMI", "DisplayPort", "etherCON", "RJ45", "XLR 3", "XLR 5", "D-sub", "Multipin", "USB", "Custom", "Edison", "powerCON", "powerCON TRUE1", "IEC C13", "IEC C14", "Socapex", "Camlock"];
  var groupRank = (fam) => {
    const i = GROUP_ORDER.indexOf(fam);
    return i < 0 ? GROUP_ORDER.length : i;
  };
  function cableDiameter(spec, connector, signal) {
    const s = String(spec ?? "").toLowerCase();
    if (/soca|19-?pin/.test(s)) return 0.85;
    if (/camlock|feeder|4\/0|2\/0/.test(s)) return 0.75;
    if (/smpte|hybrid fib/.test(s)) return 0.36;
    if (/powercon|true1|iec|edison|power|16\/3|14\/3|12\/3/.test(s)) return 0.34;
    if (/12g|rg-?6|1694/.test(s)) return 0.27;
    if (/mini|1855|hd-?bnc/.test(s)) return 0.16;
    if (/sdi|coax|bnc|rg-?59/.test(s)) return 0.24;
    if (/cat ?6a|cat ?7/.test(s)) return 0.29;
    if (/cat|ethercon|rj-?45|network/.test(s)) return 0.24;
    if (/fib|om\d|os\d|lc|opticalcon|mpo/.test(s)) return 0.13;
    if (/hdmi|displayport|\bdp\b/.test(s)) return 0.28;
    if (/xlr|mic|aes|audio|dmx/.test(s)) return 0.25;
    if (/usb/.test(s)) return 0.18;
    if (connector) return glyphOf(connector).dia;
    return { POWER: 0.34, FIBER: 0.13, NETWORK: 0.24, AUDIO: 0.25 }[signal] ?? 0.24;
  }
  function suggestSpec(connA, connB, signal, labels = "") {
    const a = normConnector(connA);
    const b = normConnector(connB);
    const has = (x2) => a === x2 || b === x2;
    if (has("Socapex")) return "Socapex 19-pin";
    if (has("powerCON TRUE1")) return "powerCON TRUE1 jumper";
    if (has("powerCON")) return "powerCON jumper";
    if (has("IEC C13") || has("IEC C14")) return "IEC C13 power";
    if (has("SMPTE 311")) return "SMPTE 311 hybrid fiber";
    if (has("opticalCON QUAD")) return "opticalCON QUAD fiber";
    if (has("opticalCON DUO")) return "opticalCON DUO fiber";
    if (has("LC")) return "OM3 LC-LC duplex";
    if (has("HD-BNC") || has("Mini BNC")) return "12G-SDI mini coax";
    if (has("BNC")) return /12g/i.test(labels) ? "12G-SDI coax" : "3G-SDI coax";
    if (has("etherCON") || has("RJ45")) return "Cat6";
    if (has("XLR 5")) return "DMX 5-pin";
    if (has("XLR 3")) return signal === "TC" ? "XLR timecode" : "XLR mic cable";
    if (has("HDMI")) return "HDMI";
    if (has("DisplayPort")) return "DisplayPort";
    if (has("USB")) return "USB";
    return "";
  }
  var STOCK_M = [0.3, 0.5, 1, 1.5, 2, 3, 5, 10, 15, 20, 25, 30, 50, 75, 100];
  function suggestLengthM(inches) {
    const need = (inches * 1.15 + 8) * 0.0254;
    return STOCK_M.find((m) => m >= need) ?? Math.ceil(need);
  }
  var TAPES = [
    { id: "red", name: "Red", hex: "#E5484D" },
    { id: "orange", name: "Orange", hex: "#F76B15" },
    { id: "yellow", name: "Yellow", hex: "#FFE629" },
    { id: "green", name: "Green", hex: "#30A46C" },
    { id: "blue", name: "Blue", hex: "#0090FF" },
    { id: "violet", name: "Violet", hex: "#8E4EC6" },
    { id: "white", name: "White", hex: "#F4F4F5" },
    { id: "grey", name: "Grey", hex: "#8B8D98" },
    { id: "black", name: "Black", hex: "#1C1C1F" },
    { id: "brown", name: "Brown", hex: "#8A5A3C" }
  ];
  var TAPE_BY_ID = Object.fromEntries(TAPES.map((t) => [t.id, t]));
  function setJack(file, portId, { label: label2, tape, signal, face, px, py, connector } = {}) {
    const p = file.ports?.[portId];
    if (!p) return { error: "That jack is no longer in the show." };
    if (label2 !== void 0) {
      const t = String(label2).trim();
      if (!t) return { error: "A jack needs a name." };
      if (portsOf(file, p.deviceId).some((o) => o.id !== p.id && o.label === t)) return { error: `${t} is already used on this device.` };
      p.label = t;
    }
    if (connector !== void 0) p.connector = normConnector(connector) || "Custom";
    if (tape !== void 0) tape && TAPE_BY_ID[tape] ? p.tape = tape : delete p.tape;
    if (signal !== void 0) signal ? p.signal = signal : delete p.signal;
    if (face !== void 0) face === "front" || face === "rear" ? p.face = face : delete p.face;
    if (px !== void 0 || py !== void 0) {
      if (px == null || py == null) {
        delete p.px;
        delete p.py;
      } else {
        p.px = Math.round(px * 100) / 100;
        p.py = Math.round(py * 100) / 100;
      }
    }
    return { id: p.id };
  }
  function jackSide(file, port) {
    const dev = file.devices?.[port?.deviceId];
    const mount = dev?.rack?.side ?? "front";
    const other = mount === "front" ? "rear" : "front";
    let own = port?.face;
    if (!own && dev?.eng?.panelId) {
      const pp = file.patchPanels?.[dev.eng.panelId];
      const x2 = pp?.connectors?.find((c) => c.front === port.id || c.rear === port.id || Array.isArray(c.rear) && c.rear.includes(port.id));
      if (x2) own = x2.front === port.id ? "front" : "rear";
    }
    if (!own) return "rear";
    return own === "front" ? mount : other;
  }
  function deviceJacks(file, dev, side, { units = 1 } = {}) {
    const prof2 = profileOf(file, dev);
    const ports = portsOf(file, dev.id).filter((p) => jackSide(file, p) === side);
    const H = units * RU_IN;
    const x0 = RAIL_IN + 0.35;
    const x1 = RACK_W_IN - RAIL_IN - 0.3;
    const top = H > 2 ? 0.42 : 0.3;
    const out = [];
    const auto = [];
    for (const p of ports) {
      const g = glyphOf(p.connector);
      const fixed = p.px != null && p.py != null ? [p.px, p.py] : Array.isArray(prof2?.panel?.[p.label]) ? prof2.panel[p.label] : null;
      if (fixed) out.push({ port: p, x: fixed[0], y: fixed[1], w: g.w, h: g.h, family: g.family, fixed: true });
      else auto.push({ port: p, g });
    }
    if (!auto.length) return out;
    const groups = /* @__PURE__ */ new Map();
    for (const a of auto.sort((p, q2) => groupRank(p.g.family) - groupRank(q2.g.family) || natural2(p.port.label, q2.port.label))) {
      if (!groups.has(a.g.family)) groups.set(a.g.family, []);
      groups.get(a.g.family).push(a);
    }
    const avail = H - top - 0.12;
    const plan = (k2) => {
      let width = 0;
      const cols = [];
      for (const [, list] of groups) {
        const gw = list[0].g.w * k2;
        const gh = list[0].g.h * k2;
        const pitchY = gh + 0.1 * k2;
        const rows = Math.max(1, Math.floor((avail + 0.1 * k2) / pitchY));
        const ncol = Math.ceil(list.length / rows);
        const pitchX = gw + 0.12 * k2;
        cols.push({ list, rows, ncol, pitchX, pitchY, gw, gh, start: width });
        width += ncol * pitchX + 0.28;
      }
      return { cols, width: width - 0.28 };
    };
    let k = 1;
    let pl = plan(k);
    while (pl.width > x1 - x0 && k > 0.45) {
      k -= 0.05;
      pl = plan(k);
    }
    const shift = x0 + Math.max(0, (x1 - x0 - pl.width) * 0.5) * 0.6;
    for (const c of pl.cols) {
      const usedRows = Math.min(c.rows, c.list.length);
      const blockH = usedRows * c.pitchY - 0.1 * k;
      const yStart = top + Math.max(0, (avail - blockH) / 2);
      c.list.forEach((a, i) => {
        const col = Math.floor(i / c.rows);
        const row = i % c.rows;
        out.push({ port: a.port, x: shift + c.start + col * c.pitchX + c.gw / 2, y: yStart + row * c.pitchY + c.gh / 2, w: c.gw, h: c.gh, family: a.g.family, fixed: false, clipped: shift + c.start + col * c.pitchX + c.gw > x1 + 0.01 });
      });
    }
    return out;
  }
  function natural2(a, b) {
    return String(a).localeCompare(String(b), void 0, { numeric: true });
  }
  function rackFace(file, rack, side, spanOf) {
    const H = rack.ru * RU_IN;
    const units = [];
    const jacks = /* @__PURE__ */ new Map();
    for (const d of vals(file.devices).filter((x2) => x2.rack?.rackId === rack.id)) {
      const n = Math.max(1, spanOf(d));
      const mount = d.rack.side ?? "front";
      const js = deviceJacks(file, d, side, { units: n });
      if (mount !== side && !js.length) continue;
      const y = H - (d.rack.ru + n - 1) * RU_IN;
      const u = { device: d, n, y, h: n * RU_IN, mount, seenFromBack: mount !== side };
      units.push(u);
      for (const j of js) jacks.set(j.port.id, { ...j, ax: j.x, ay: y + j.y, unit: u });
    }
    return { H, units: units.sort((a, b) => a.y - b.y), jacks };
  }
  var dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  function solveZ(r) {
    if (r <= 1) return 1e-6;
    let lo = 1e-6;
    let hi = 1;
    while (Math.sinh(hi) / hi < r && hi < 60) hi *= 2;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (Math.sinh(mid) / mid < r) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function catenary(a, b, L, { n = 40, floorY = Infinity } = {}) {
    const chord = dist(a, b);
    if (!(L > chord * 1.0005)) {
      const pts2 = Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }));
      return { pts: pts2, taut: true, short: L != null && L < chord * 0.995, lowest: Math.max(a.y, b.y) };
    }
    let p = a;
    let q2 = b;
    if (q2.x < p.x) [p, q2] = [q2, p];
    let h2 = q2.x - p.x;
    const minH = Math.min(0.9, L * 0.08);
    let cx = 0;
    if (h2 < minH) {
      cx = (minH - h2) / 2;
      h2 = minH;
    }
    const P2 = { x: p.x - cx, y: -p.y };
    const Q = { x: q2.x + cx, y: -q2.y };
    const v = Q.y - P2.y;
    const Lh = Math.sqrt(Math.max(L * L - v * v, h2 * h2 * 1.000001));
    const z = solveZ(Lh / h2);
    const A3 = h2 / (2 * z);
    const x0 = (P2.x + Q.x) / 2 - A3 * Math.atanh(Math.max(-0.999999, Math.min(0.999999, v / L)));
    const C = P2.y - A3 * Math.cosh((P2.x - x0) / A3);
    const pts = [];
    let lowest = -Infinity;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x2 = P2.x + h2 * t;
      let y = -(A3 * Math.cosh((x2 - x0) / A3) + C);
      if (y > floorY) y = floorY;
      lowest = Math.max(lowest, y);
      pts.push({ x: x2, y });
    }
    if (p !== a) pts.reverse();
    pts[0] = { ...a };
    pts[pts.length - 1] = { ...b };
    return { pts, taut: false, short: false, lowest };
  }
  function polyLength(pts) {
    let s = 0;
    for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
    return s;
  }
  function pointAt(pts, s) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = dist(pts[i - 1], pts[i]);
      if (acc + d >= s || i === pts.length - 1) {
        const t = d ? Math.min(1, Math.max(0, (s - acc) / d)) : 0;
        const a = pts[i - 1];
        const b = pts[i];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, tx: d ? (b.x - a.x) / d : 0, ty: d ? (b.y - a.y) / d : 1 };
      }
      acc += d;
    }
    return { ...pts[0], tx: 0, ty: 1 };
  }
  function hang(a, b, lengthIn, { floorY = Infinity, n = 40, sway = 0 } = {}) {
    const chord = dist(a, b);
    const known = Number.isFinite(lengthIn) && lengthIn > 0;
    const L = known ? lengthIn : chord * 1.08 + 4;
    const slack = L - chord;
    const coilIn = slack > MAX_SLACK_IN ? slack - MAX_SLACK_IN : 0;
    const drawn = (coilIn ? chord + MAX_SLACK_IN : L) * (1 + sway);
    const r = catenary(a, b, drawn, { n, floorY });
    return { ...r, lengthIn: L, known, chord, slack, coilIn, onFloor: Number.isFinite(floorY) && r.lowest >= floorY - 1e-6 };
  }
  function dress(a, b, { aBottom, bBottom, left, right, lane = 0, pitch = 0.3 }) {
    const mid = (a.x + b.x) / 2;
    const goLeft = mid - left < right - mid;
    const cx = goLeft ? left + lane * pitch : right - lane * pitch;
    const ya = Math.max(a.y + 0.25, aBottom - 0.12 - lane * 0.05);
    const yb = Math.max(b.y + 0.25, bBottom - 0.12 - lane * 0.05);
    if (Math.abs(a.y - b.y) < 0.01 && Math.abs(a.x - b.x) < 6) {
      const y = Math.max(ya, yb);
      return { pts: [a, { x: a.x, y }, { x: b.x, y }, b], side: null };
    }
    return { pts: [a, { x: a.x, y: ya }, { x: cx, y: ya }, { x: cx, y: yb }, { x: b.x, y: yb }, b], side: goLeft ? "left" : "right" };
  }
  function roundCorners(pts, r = 0.25, steps = 5) {
    if (pts.length < 3) return pts;
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const d1 = dist(p0, p1);
      const d2 = dist(p1, p2);
      const rr = Math.min(r, d1 / 2, d2 / 2);
      if (rr < 1e-3) {
        out.push(p1);
        continue;
      }
      const a = { x: p1.x + (p0.x - p1.x) * rr / d1, y: p1.y + (p0.y - p1.y) * rr / d1 };
      const c = { x: p1.x + (p2.x - p1.x) * rr / d2, y: p1.y + (p2.y - p1.y) * rr / d2 };
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        out.push({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * p1.x + t * t * c.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * p1.y + t * t * c.y });
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function makeRope(a, b, L, n = 16) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * 0.01 });
    }
    return { pts, prev: pts.map((p) => ({ ...p })), seg: L / n, n };
  }
  function stepRope(rope, a, b, { dt = 1 / 60, gravity = 386, damping = 0.985, iters = 14, floorY = Infinity, minX = -Infinity, maxX = Infinity } = {}) {
    const { pts, prev, seg } = rope;
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i];
      const q2 = prev[i];
      const vx = (p.x - q2.x) * damping;
      const vy = (p.y - q2.y) * damping;
      q2.x = p.x;
      q2.y = p.y;
      p.x += vx;
      p.y += vy + gravity * dt * dt;
    }
    for (let k = 0; k < iters; k++) {
      pts[0].x = a.x;
      pts[0].y = a.y;
      pts[pts.length - 1].x = b.x;
      pts[pts.length - 1].y = b.y;
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i];
        const q2 = pts[i + 1];
        const dx = q2.x - p.x;
        const dy = q2.y - p.y;
        const d = Math.hypot(dx, dy) || 1e-9;
        if (d <= seg) continue;
        const diff = (d - seg) / d;
        const wp = i === 0 ? 0 : 0.5;
        const wq = i + 1 === pts.length - 1 ? 0 : 0.5;
        const s = wp + wq || 1;
        p.x += dx * diff * wp / s;
        p.y += dy * diff * wp / s;
        q2.x -= dx * diff * wq / s;
        q2.y -= dy * diff * wq / s;
      }
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i];
        if (p.y > floorY) p.y = floorY;
        if (p.x < minX) p.x = minX;
        if (p.x > maxX) p.x = maxX;
      }
    }
    pts[0].x = a.x;
    pts[0].y = a.y;
    pts[pts.length - 1].x = b.x;
    pts[pts.length - 1].y = b.y;
    return rope;
  }
  function reach(fixed, want, L) {
    if (!(L > 0)) return { ...want, limited: false };
    const d = dist(fixed, want);
    if (d <= L) return { ...want, limited: false };
    return { x: fixed.x + (want.x - fixed.x) * L / d, y: fixed.y + (want.y - fixed.y) * L / d, limited: true };
  }
  function smoothPath(pts, k = 1) {
    if (!pts.length) return "";
    const P2 = pts.map((p) => [p.x * k, p.y * k]);
    const f = (v) => Math.round(v * 1e3) / 1e3;
    let d = `M${f(P2[0][0])},${f(P2[0][1])}`;
    if (P2.length === 2) return d + `L${f(P2[1][0])},${f(P2[1][1])}`;
    for (let i = 0; i < P2.length - 1; i++) {
      const p0 = P2[i - 1] ?? P2[i];
      const p1 = P2[i];
      const p2 = P2[i + 1];
      const p3 = P2[i + 2] ?? p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
    }
    return d;
  }
  function landing(file, fromPortId, candidates, check, { ignoreCableId = null } = {}) {
    const out = /* @__PURE__ */ new Map();
    for (const pid of candidates) {
      if (pid === fromPortId) continue;
      const r = check(file, fromPortId, pid, { ignoreCableId });
      out.set(pid, r.errs.length ? { state: "bad", why: r.errs[0] } : r.warns.length ? { state: "warn", why: r.warns[0] } : { state: "ok", why: "" });
    }
    return out;
  }

  // src/production/eng/docs.js
  function cableRows(file, cables) {
    const head = ["Cable ID", "Kind", "Rack", "From", "To", "Signal name", "Signal type", "Connector A", "Connector B", "Cable type", "Length m", "Length ft", "Colour", "Loom", "Case", "Status", "Verification", "Revision", "Notes"];
    const rows = cables.map((c) => describe(file, c)).sort((a, b) => a.code.localeCompare(b.code, void 0, { numeric: true })).map((d) => [
      d.code,
      d.kind,
      d.rack,
      portLocation(file, d.fromPort?.id),
      portLocation(file, d.toPort?.id),
      d.signalName,
      SIGNAL_BY_ID[d.signal]?.name ?? d.signal,
      d.connA,
      d.connB,
      d.spec,
      d.m ?? "",
      d.ft ?? "",
      d.color,
      d.loom,
      d.caseId ? (file.truck?.cases ?? []).find((k) => k.id === d.caseId)?.label ?? "" : "",
      d.state,
      d.verify,
      d.revision,
      d.notes
    ]);
    return [head, ...rows];
  }
  function inventoryRows(file, devices) {
    return [["Device", "Definition", "Category", "Rack", "U", "Side", "RU", "Weight lb", "Power W", "Spec status"], ...devices.map((d) => {
      const p = profileOf(file, d);
      const r = d.rack?.rackId ? file.racks[d.rack.rackId] : null;
      return [d.label, p?.name ?? "", p?.cat ?? "", r ? rackCode(r) : "", d.rack?.ru ?? "", d.rack?.side ?? "", p?.ru ?? "", p?.lb ?? "", p?.w ?? "", p ? p.est ? "estimated" : "confirmed" : "no definition"];
    })];
  }
  function networkRows(file, devices) {
    const set2 = new Set(devices.map((d) => d.id));
    return [["Device", "Port", "IP", "VLAN", "Hostname", "Cable"], ...vals(file.ports).filter((p) => set2.has(p.deviceId) && (p.net || portSignal(p) === "NETWORK")).map((p) => [file.devices[p.deviceId].label, p.label, p.net?.ip ?? "", p.net?.vlan ?? "", p.net?.host ?? "", (cableIndex(file).get(p.id) ?? []).map((c) => c.cable_tag).join(" ")])];
  }
  function panelRows(file, p) {
    const idx = cableIndex(file);
    return [["Position", "Label", "Connector", "Signal", "Mapping", "Rear cable", "Rear far end", "Front cable", "Front far end", "Department", "Spare"], ...(p.connectors ?? []).map((c) => {
      const rears = Array.isArray(c.rear) ? c.rear : c.rear ? [c.rear] : [];
      const rc = rears.flatMap((r) => (idx.get(r) ?? []).map((cb) => ({ cb, far: cb.source_port_id === r ? cb.destination_port_id : cb.source_port_id })));
      const fc = (idx.get(c.front) ?? []).map((cb) => ({ cb, far: cb.source_port_id === c.front ? cb.destination_port_id : cb.source_port_id }));
      return [c.key, c.label, c.connector, SIGNAL_BY_ID[c.signal]?.name ?? "", c.mode, rc.map((z) => z.cb.cable_tag).join(" "), rc.map((z) => portLocation(file, z.far)).join("; "), fc.map((z) => z.cb.cable_tag).join(" "), fc.map((z) => portLocation(file, z.far)).join("; "), c.dept ?? "", c.spare ? "yes" : ""];
    })];
  }
  function cableLabel(file, c, end = "A") {
    const d = describe(file, c);
    const here = end === "A" ? c.source_port_id : c.destination_port_id;
    const there = end === "A" ? c.destination_port_id : c.source_port_id;
    const route = c.route_id ? file.engineering?.routes?.[c.route_id]?.name ?? "" : "";
    return {
      id: c.id,
      code: c.cable_tag,
      line1: `${c.cable_tag}${d.signalName ? " | " + d.signalName : ""}`,
      here: `HERE: ${portLocation(file, here)}${file.ports?.[here]?.tape && TAPE_BY_ID[file.ports[here].tape] ? ` \xB7 ${TAPE_BY_ID[file.ports[here].tape].name.toUpperCase()} TAPE` : ""}`,
      to: `TO:   ${portLocation(file, there)}`,
      spec: [SIGNAL_BY_ID[d.signal]?.name ?? "", d.m != null ? `${d.m} m` : "", route].filter(Boolean).join(" | "),
      end
    };
  }
  function labelRows(file, cables) {
    return [["Cable ID", "End", "Line 1", "Here", "To", "Spec"], ...cables.flatMap((c) => ["A", "B"].map((e) => {
      const l = cableLabel(file, c, e);
      return [l.code, e, l.line1, l.here, l.to, l.spec];
    }))];
  }
  function rackSvg(file, rack, side = "front") {
    const U2 = 24;
    const W = 460;
    const H = rack.ru * U2;
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id && (d.rack.side ?? "front") === side);
    const occ = occupancy(file, rack.id).filter((o) => o.side === side && o.depth);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W + 70} ${H + 30}" width="${W + 70}" height="${H + 30}" font-family="Inter,Arial,sans-serif">`;
    s += `<text x="34" y="14" font-size="12" font-weight="600">${xmlEsc(rack.name)} \xB7 ${side.toUpperCase()}</text>`;
    s += `<rect x="34" y="20" width="${W}" height="${H}" fill="#fff" stroke="#222"/>`;
    for (let u = 1; u <= rack.ru; u++) {
      const y = 20 + H - u * U2;
      s += `<line x1="34" y1="${y}" x2="${34 + W}" y2="${y}" stroke="#ddd"/><text x="28" y="${y + U2 * 0.66}" font-size="10" text-anchor="end">${u}</text>`;
      const blk = occ.find((o) => o.u === u);
      if (blk) s += `<text x="40" y="${y + U2 * 0.66}" font-size="9" fill="#888">behind ${xmlEsc(file.devices[blk.deviceId].label)}</text>`;
    }
    for (const d of devs) {
      const n = span(file, d);
      const y = 20 + H - (d.rack.ru + n - 1) * U2;
      const p = profileOf(file, d);
      s += `<rect x="36" y="${y + 1}" width="${W - 4}" height="${n * U2 - 2}" rx="2" fill="${d.eng?.panelId ? "#eef7f6" : "#f2f4f7"}" stroke="#333"/>`;
      s += `<text x="44" y="${y + 15}" font-size="11" font-weight="600">${xmlEsc(d.label)}</text><text x="${W + 26}" y="${y + 15}" font-size="9" text-anchor="end" fill="#555">${xmlEsc(p?.name ?? "")}</text>`;
    }
    return s + "</svg>";
  }
  function panelSvg(file, p, side = "front") {
    const S = 36;
    const cols = p.cols;
    const W = cols * S + 20;
    const rows = Math.ceil((p.connectors ?? []).length / cols);
    const H = rows * (S + 18) + 34;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter,Arial,sans-serif"><text x="10" y="14" font-size="12" font-weight="600">${xmlEsc(p.code)} \xB7 ${xmlEsc(p.name)} \xB7 ${side.toUpperCase()}</text><rect x="1" y="20" width="${W - 2}" height="${H - 22}" fill="#fff" stroke="#222"/>`;
    (p.connectors ?? []).forEach((c, i) => {
      const cx = 10 + i % cols * S + S / 2;
      const cy = 30 + Math.floor(i / cols) * (S + 18) + S / 2;
      const blank = c.mode === "blank" || side === "rear" && c.mode === "front-only";
      const col = c.color || SIGNAL_BY_ID[c.signal]?.color || "#999";
      s += blank ? `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" fill="#eee" stroke="#999"/>` : `<circle cx="${cx}" cy="${cy}" r="11" fill="#fff" stroke="${col}" stroke-width="3"/>`;
      s += `<text x="${cx}" y="${cy + 4}" font-size="9" text-anchor="middle">${xmlEsc(c.key)}</text><text x="${cx}" y="${cy + 25}" font-size="8" text-anchor="middle">${xmlEsc((c.label || "").slice(0, 8))}</text>`;
    });
    return s + "</svg>";
  }
  function docMeta(file, title) {
    const rev = latest(file);
    const changes = rev ? compare(file, rev.no)?.total ?? 0 : 0;
    return { show: file.show?.name ?? "Show", title, revision: rev ? `Rev ${rev.no}${rev.label && rev.label !== `Rev ${rev.no}` ? ` (${rev.label})` : ""}${changes ? ` + ${changes} unissued change(s)` : ""}` : "Not issued (working copy)", issued: rev ? new Date(rev.issuedAt).toLocaleDateString() : (/* @__PURE__ */ new Date()).toLocaleDateString(), draft: !rev || changes > 0 };
  }
  var tableHtml = (rows) => `<table><thead><tr>${rows[0].map((h2) => `<th>${xmlEsc(h2)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((v) => `<td>${xmlEsc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  function htmlDoc(file, title, pages) {
    const m = docMeta(file, title);
    const N = pages.length;
    return `<!doctype html><html><head><meta charset="utf-8"><title>${xmlEsc(m.show)} \xB7 ${xmlEsc(title)}</title><style>
@page{size:landscape;margin:12mm}body{font:11px/1.35 Inter,Arial,sans-serif;color:#111;margin:0}
.page{page-break-after:always;padding:6px 2px;min-height:170mm;position:relative}.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px}header b{font-size:13px}
footer{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;border-top:1px solid #999;padding-top:3px;font-size:9px;color:#444}
table{border-collapse:collapse;width:100%;font-size:9.5px}th,td{border:1px solid #bbb;padding:2px 4px;text-align:left;vertical-align:top}th{background:#eee}
h2{font-size:13px;margin:6px 0}.draft{color:#b00;font-weight:700}svg{max-width:100%;height:auto}</style></head><body>
${pages.map((p, i) => `<section class="page"><header><span><b>${xmlEsc(m.show)}</b> \xB7 ${xmlEsc(title)}</span><span>${xmlEsc(m.revision)} \xB7 issued ${xmlEsc(m.issued)}${m.draft ? ' \xB7 <span class="draft">DRAFT</span>' : ""}</span></header><h2>${xmlEsc(p.heading)}</h2>${p.html}<footer><span>${xmlEsc(m.show)} \xB7 ${xmlEsc(title)} \xB7 ${xmlEsc(m.revision)}</span><span>Page ${i + 1} of ${N}</span></footer></section>`).join("\n")}
</body></html>`;
  }
  function rackPackage(file, rack) {
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
    const cab = cablesForRack(file, rack.id);
    const panels = vals(file.patchPanels).filter((p) => p.rackId === rack.id && p.deviceId);
    const wt = rackWeight(file, rack.id);
    const pw = rackPower(file, rack.id);
    const revs = file.engineering?.revisions ?? [];
    const verifyRows = [["Cable ID", "From", "To", "Result (pass/fail)", "Tested by", "Date", "Notes"], ...[...cab.internal, ...cab.external].map((c) => [c.cable_tag, portName(file, c.source_port_id), portName(file, c.destination_port_id), c.verification?.status === "verified" ? "PASS (recorded)" : c.verification?.status === "failed" ? "FAIL (recorded)" : "", c.verification?.by ?? "", c.verification?.at ? new Date(c.verification.at).toLocaleDateString() : "", ""])];
    const pages = [
      { heading: "Overview", html: `<p>${xmlEsc(rack.name)} \xB7 ${rack.ru} RU \xB7 ${xmlEsc(rack.zone ?? "")} \xB7 ${xmlEsc(rack.caseProfile ?? "")}</p><p>${devs.length} devices \xB7 ${cab.internal.length} internal cables \xB7 ${cab.external.length} external connections \xB7 ${wt.lb} lb equipment${wt.unknown ? ` (+${wt.unknown} without weight)` : ""} \xB7 ${pw.w} W${pw.unknown ? ` (+${pw.unknown} without power figure)` : ""}</p>` },
      { heading: "Front elevation", html: rackSvg(file, rack, "front") },
      { heading: "Rear elevation", html: rackSvg(file, rack, "rear") },
      { heading: "Internal cable schedule", html: tableHtml(cableRows(file, cab.internal)) },
      { heading: "External connection schedule", html: tableHtml(cableRows(file, cab.external)) },
      ...panels.flatMap((p) => [{ heading: `Patch panel ${p.code} \xB7 front and rear`, html: panelSvg(file, p, "front") + panelSvg(file, p, "rear") }, { heading: `Patch panel ${p.code} \xB7 termination schedule`, html: tableHtml(panelRows(file, p)) }]),
      ...tapeRows(file, devs).length > 1 ? [{ heading: "Jack names and tape colours", html: tableHtml(tapeRows(file, devs)) }] : [],
      { heading: "Equipment inventory", html: tableHtml(inventoryRows(file, devs)) },
      { heading: "Network assignments", html: tableHtml(networkRows(file, devs)) },
      { heading: "Power", html: tableHtml([["Device", "U", "Definition W"], ...devs.map((d) => [d.label, d.rack.ru, profileOf(file, d)?.w ?? "unknown"])]) },
      { heading: "Cable labels", html: tableHtml(labelRows(file, [...cab.internal, ...cab.external])) },
      { heading: "Verification sheet", html: tableHtml(verifyRows) },
      { heading: "Revision history", html: revs.length ? tableHtml([["Rev", "Label", "Kind", "Issued", "By"], ...revs.map((r) => [r.no, r.label, r.kind, new Date(r.issuedAt).toLocaleString(), r.issuedBy])]) : "<p>No engineering revision issued yet. This is a working copy.</p>" }
    ];
    return htmlDoc(file, `Rack ${rackCode(rack)} documentation`, pages);
  }
  function tapeRows(file, devices) {
    const ids = new Set(devices.map((d) => d.id));
    const idx = cableIndex(file);
    return [["Device", "Jack", "Connector", "Tape", "Cable"], ...vals(file.ports).filter((p) => ids.has(p.deviceId) && p.tape).map((p) => [file.devices[p.deviceId].label, p.label, p.connector ?? "", TAPE_BY_ID[p.tape]?.name ?? p.tape, (idx.get(p.id) ?? []).map((c) => c.cable_tag).join(" ")])];
  }
  function rackWorkbookSheets(file, rack) {
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id);
    const cab = cablesForRack(file, rack.id);
    const panels = vals(file.patchPanels).filter((p) => p.rackId === rack.id && p.deviceId);
    return [
      { name: "Internal", rows: cableRows(file, cab.internal) },
      { name: "External", rows: cableRows(file, cab.external) },
      { name: "Inventory", rows: inventoryRows(file, devs) },
      { name: "Network", rows: networkRows(file, devs) },
      { name: "Labels", rows: labelRows(file, [...cab.internal, ...cab.external]) },
      ...tapeRows(file, devs).length > 1 ? [{ name: "Tape", rows: tapeRows(file, devs) }] : [],
      ...panels.map((p) => ({ name: p.code, rows: panelRows(file, p) }))
    ];
  }
  function panelStrip(file, p) {
    const cells = (p.connectors ?? []).map((c) => `<td style="width:${100 / p.cols}%;text-align:center;border:1px solid #000;font:bold 8px Arial">${xmlEsc(c.key)}<br>${xmlEsc(c.label || "")}</td>`);
    const rows = [];
    for (let i = 0; i < cells.length; i += p.cols) rows.push(`<tr>${cells.slice(i, i + p.cols).join("")}</tr>`);
    return htmlDoc(file, `${p.code} identification strip`, [{ heading: `${p.code} \xB7 ${p.name} (cut along the border; 482.6 mm overall for 19\u2033)`, html: `<table style="width:482.6mm;table-layout:fixed">${rows.join("")}</table>` }]);
  }

  // src/production/eng/addto.js
  var addto_exports = {};
  __export(addto_exports, {
    addFromLibrary: () => addFromLibrary,
    applyImport: () => applyImport,
    applyPackage: () => applyPackage,
    asPackage: () => asPackage,
    capturePackage: () => capturePackage,
    copyCandidates: () => copyCandidates,
    copyFromShow: () => copyFromShow,
    libraryEntries: () => libraryEntries,
    parseCsv: () => parseCsv,
    placeholderProfile: () => placeholderProfile,
    previewImport: () => previewImport,
    searchLibrary: () => searchLibrary,
    specSummary: () => specSummary,
    venueKeyFor: () => venueKeyFor,
    zonePoint: () => zonePoint
  });
  var low = (s) => String(s ?? "").trim().toLowerCase();
  function libraryEntries(file, appLibrary2 = []) {
    const out = /* @__PURE__ */ new Map();
    for (const p of appLibrary2) if (p?.id) out.set(p.id, { ...p, source: "library" });
    for (const p of vals(file.gearProfiles)) if (p?.id) out.set(p.id, { ...p, source: out.has(p.id) ? "library" : "show" });
    return [...out.values()];
  }
  function searchLibrary(entries, { q: q2 = "", cat: cat2 = "", rackOnly = false } = {}) {
    const words = low(q2).split(/\s+/).filter(Boolean);
    return entries.filter((p) => {
      if (cat2 && p.cat !== cat2) return false;
      if (rackOnly && !(p.ru > 0)) return false;
      const hay = low([p.name, p.model, p.cat, p.kind].join(" "));
      return words.every((w) => hay.includes(w));
    });
  }
  function specSummary(p) {
    const unknown = [];
    if (!Number.isFinite(p?.w)) unknown.push("power");
    if (!Number.isFinite(p?.lb)) unknown.push("weight");
    if (p?.ru == null) unknown.push("rack units");
    const nPorts = ["ins", "outs", "net"].reduce((n, k) => n + (p?.ports?.[k]?.length ?? 0), 0);
    if (!nPorts) unknown.push("ports");
    return { ru: p?.ru ?? null, w: Number.isFinite(p?.w) ? p.w : null, lb: Number.isFinite(p?.lb) ? p.lb : null, ports: nPorts, est: !!p?.est, unknown };
  }
  function addFromLibrary(file, { profile: prof0, qty = 1, rackId = null, ru = null, side = "front", zone = "", label: label2 = "", origin = "library" }) {
    if (!prof0?.id) return { error: "Pick an equipment definition first." };
    const { source: _src, ...profile } = prof0;
    const n = Math.max(1, Math.min(200, Math.floor(+qty) || 1));
    const added = [];
    const notes = [];
    for (let i = 0; i < n; i++) {
      let r = addDevice(file, { profile, label: label2, rackId, ru: i === 0 ? ru : null, side, zone });
      if (r.error && rackId) {
        notes.push(`${label2 || profile.name}${n > 1 ? ` #${i + 1}` : ""}: ${r.error} Added without a rack.`);
        r = addDevice(file, { profile, label: label2, zone: zone || file.racks?.[rackId]?.zone || "" });
      }
      if (r.error) return { error: r.error, added, notes };
      file.devices[r.id].origin = origin;
      added.push(r.id);
    }
    log2(file, "add-to-show", `${n} \xD7 ${profile.name} (${origin})`);
    return { added, notes };
  }
  function capturePackage(file, { name = "", notes = "", rackIds = [], deviceIds = [] } = {}) {
    const racks = rackIds.map((id) => rackToTemplate(file, id)).filter(Boolean);
    const inRack = new Set(racks.flatMap((t) => t.devices.map((d) => d.id)));
    const loose = deviceIds.filter((id) => file.devices?.[id] && !inRack.has(id)).map((id) => clone2(file.devices[id]));
    for (const d of loose) delete d.rack;
    const looseIds = new Set(loose.map((d) => d.id));
    const ports = vals(file.ports).filter((p) => looseIds.has(p.deviceId)).map(clone2);
    const all = /* @__PURE__ */ new Set([...ports.map((p) => p.id), ...racks.flatMap((t) => t.ports.map((p) => p.id))]);
    const rackCable = new Set(racks.flatMap((t) => t.cables.map((c) => c.id)));
    const cables = vals(file.cables).filter((c) => !rackCable.has(c.id) && all.has(c.source_port_id) && all.has(c.destination_port_id)).map(clone2);
    const profiles = {};
    for (const d of loose) if (file.gearProfiles?.[d.profileId]) profiles[d.profileId] = clone2(file.gearProfiles[d.profileId]);
    return {
      id: uid2(),
      kind: "package",
      name: name || "Package",
      notes,
      savedAt: (/* @__PURE__ */ new Date()).toISOString(),
      source: { show: file.show?.name ?? "", showId: file.show?.id ?? "" },
      profiles,
      racks,
      devices: loose,
      ports,
      cables,
      counts: { racks: racks.length, devices: loose.length + racks.reduce((n, t) => n + t.devices.length, 0), cables: cables.length + racks.reduce((n, t) => n + t.cables.length, 0) }
    };
  }
  var asPackage = (x2) => x2?.kind === "rack-template" ? { id: x2.id, kind: "package", name: x2.name, savedAt: x2.savedAt, profiles: {}, racks: [x2], devices: [], ports: [], cables: [], counts: { racks: 1, devices: x2.devices.length, cables: x2.cables.length } } : x2;
  function applyPackage(file, pkgIn, { zone = "", rackId = null, origin = "" } = {}) {
    const pkg = asPackage(pkgIn);
    if (!pkg || pkg.kind !== "package") return { error: "That is not a GENLOCK package." };
    const org = origin || `package:${pkg.name}`;
    const map = /* @__PURE__ */ new Map();
    const nid = (old) => {
      if (old == null) return old;
      if (!map.has(old)) map.set(old, uid2());
      return map.get(old);
    };
    const out = { racks: [], devices: [], cables: [], notes: [], keptProfiles: [] };
    const allProfiles = { ...pkg.profiles ?? {} };
    for (const t of pkg.racks ?? []) Object.assign(allProfiles, t.profiles ?? {});
    for (const [pid, p] of Object.entries(allProfiles)) {
      if (!file.gearProfiles[pid]) file.gearProfiles[pid] = clone2(p);
      else if (JSON.stringify(file.gearProfiles[pid]) !== JSON.stringify(p)) out.keptProfiles.push(file.gearProfiles[pid].name ?? pid);
    }
    for (const t of pkg.racks ?? []) {
      const before = new Set(Object.keys(file.cables));
      const r = applyRackTemplate(file, t, { zone, map, origin: org });
      if (r.error) {
        out.notes.push(`${t.name}: ${r.error}`);
        continue;
      }
      out.racks.push(r.code);
      for (const id of Object.keys(file.cables)) if (!before.has(id)) out.cables.push(id);
      for (const d of t.devices) out.devices.push(nid(d.id));
    }
    const names = new Set(vals(file.devices).map((d) => d.label));
    for (const d of pkg.devices ?? []) {
      const id = nid(d.id);
      let label2 = d.label;
      for (let i = 2; names.has(label2); i++) label2 = `${d.label} ${i}`;
      names.add(label2);
      const dev = { ...clone2(d), id, label: label2, zone: zone || d.zone || "", origin: org, links: (d.links ?? []).map((l) => ({ ...l, id: uid2(), a: nid(l.a), b: nid(l.b) })) };
      delete dev.rack;
      delete dev.eng;
      file.devices[id] = dev;
      if (rackId && file.racks?.[rackId] && (file.gearProfiles[d.profileId]?.ru ?? 1) > 0) {
        const n = span(file, dev);
        const at = firstFree(file, rackId, n, "front");
        if (at != null) dev.rack = { rackId, ru: at, side: "front" };
        else out.notes.push(`${label2}: no free ${n} RU in ${rackCode(file.racks[rackId])}; added without a rack.`);
      }
      out.devices.push(id);
    }
    for (const p of pkg.ports ?? []) file.ports[nid(p.id)] = { ...clone2(p), id: nid(p.id), deviceId: nid(p.deviceId) };
    const rackOfPort = (pid) => file.devices[file.ports[pid]?.deviceId]?.rack?.rackId ?? null;
    for (const c of pkg.cables ?? []) {
      const s = nid(c.source_port_id), d = nid(c.destination_port_id);
      if (!file.ports[s] || !file.ports[d]) {
        out.notes.push(`${c.cable_tag ?? "A connection"}: an end is missing in the package; skipped.`);
        continue;
      }
      const ra = rackOfPort(s), rb = rackOfPort(d);
      const code = ra && ra === rb ? nextCode(file, "internal", { rack: rackCode(file.racks[ra]) }) : nextCode(file, "external");
      const id = nid(c.id);
      const nc = { ...clone2(c), id, cable_tag: code, source_port_id: s, destination_port_id: d, deployment_status: "PLANNED", origin: org };
      for (const k of ["workflow", "verification", "case_id", "loomId", "loom", "rev"]) delete nc[k];
      file.cables[id] = nc;
      out.cables.push(id);
    }
    log2(file, "add-to-show", `${pkg.name}: ${out.racks.length} rack(s), ${out.devices.length} device(s), ${out.cables.length} connection(s)`);
    return out;
  }
  function copyCandidates(source) {
    const racks = vals(source?.racks).map((r) => ({ id: r.id, name: r.name, code: rackCode(r), ru: r.ru, devices: vals(source.devices).filter((d) => d.rack?.rackId === r.id).length }));
    const loose = vals(source?.devices).filter((d) => !d.rack?.rackId).map((d) => ({ id: d.id, label: d.label, profile: source.gearProfiles?.[d.profileId]?.name ?? "" }));
    return { racks, loose };
  }
  function copyFromShow(target, source, { rackIds = [], deviceIds = [], zone = "" } = {}) {
    if (!source?.show) return { error: "That show could not be read." };
    if (source.show.id === target.show?.id) return { error: "Pick a different show to copy from." };
    const pkg = capturePackage(source, { name: `From ${source.show.name}`, rackIds, deviceIds });
    return applyPackage(target, pkg, { zone, origin: `copy:${source.show.name}` });
  }
  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", q2 = false;
    const s = String(text ?? "").replace(/^﻿/, "");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q2) {
        if (ch === '"' && s[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') q2 = false;
        else cell += ch;
      } else if (ch === '"') q2 = true;
      else if (ch === "," || ch === "	") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && s[i + 1] === "\n") i++;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter((r) => r.some((c) => c.trim() !== ""));
  }
  var COLS2 = {
    name: ["name", "item", "equipment", "description", "device"],
    model: ["model", "part", "part number", "model number"],
    def: ["definition", "definition id", "profile", "profile id", "library id"],
    qty: ["qty", "quantity", "count", "qnty"],
    rack: ["rack", "rack id", "rack code"],
    ru: ["ru", "u", "position", "rack position", "rack u"],
    side: ["side", "face"],
    zone: ["zone", "location", "area"],
    label: ["label", "tag", "asset label", "instance"]
  };
  function previewImport(file, text, appLibrary2 = []) {
    const t = String(text ?? "").trim();
    if (!t) return { error: "The file is empty." };
    if (t[0] === "{" || t[0] === "[") {
      let j;
      try {
        j = JSON.parse(t);
      } catch (e) {
        return { error: `Not valid JSON: ${e.message}` };
      }
      if (j?.kind === "package" || j?.kind === "rack-template") {
        const pkg = asPackage(j);
        return { format: "package", pkg, summary: `${pkg.name}: ${pkg.counts?.racks ?? pkg.racks.length} rack(s), ${pkg.counts?.devices ?? "?"} device(s), ${pkg.counts?.cables ?? "?"} connection(s)` };
      }
      if (j?.show && j?.devices && j?.racks) {
        const pkg = capturePackage(j, { name: `Import from ${j.show.name ?? "show file"}`, rackIds: Object.keys(j.racks), deviceIds: vals(j.devices).filter((d) => !d.rack?.rackId).map((d) => d.id) });
        return { format: "package", pkg, summary: `Show file "${j.show.name ?? ""}": ${pkg.counts.racks} rack(s), ${pkg.counts.devices} device(s), ${pkg.counts.cables} connection(s). The show itself is not opened or replaced; its equipment is added to this show.` };
      }
      if (Array.isArray(j)) return previewRows(file, j.map((o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [low(k), v]))), appLibrary2);
      return { error: "This JSON is not a GENLOCK package, rack template or show file." };
    }
    const rows = parseCsv(t);
    if (rows.length < 2) return { error: "The CSV needs a header row and at least one item." };
    const head = rows[0].map(low);
    const objs = rows.slice(1).map((r) => Object.fromEntries(head.map((h2, i) => [h2, (r[i] ?? "").trim()])));
    return previewRows(file, objs, appLibrary2);
  }
  function pick(o, key2) {
    for (const k of COLS2[key2]) if (o[k] != null && String(o[k]).trim() !== "") return String(o[k]).trim();
    return "";
  }
  function previewRows(file, objs, appLibrary2) {
    const entries = libraryEntries(file, appLibrary2);
    const byId = new Map(entries.map((p) => [p.id, p]));
    const byModel = /* @__PURE__ */ new Map();
    const byName = /* @__PURE__ */ new Map();
    for (const p of entries) {
      if (p.model) byModel.set(low(p.model), p);
      byName.set(low(p.name), p);
    }
    const racks = vals(file.racks);
    const names = new Set(vals(file.devices).map((d) => d.label));
    const known = Object.values(COLS2).flat();
    if (!objs.some((o) => known.some((k) => k in o))) return { error: `No recognised columns. Use: name, model, qty, rack, ru, side, zone, label (or definition id).` };
    const rows = objs.map((o, i) => {
      const name = pick(o, "name"), model = pick(o, "model"), def = pick(o, "def");
      const issues = [];
      let match = null, by = null;
      if (def && byId.has(def)) {
        match = byId.get(def);
        by = "definition id";
      } else if (model && byModel.has(low(model))) {
        match = byModel.get(low(model));
        by = "model";
      } else if (name && byName.has(low(name))) {
        match = byName.get(low(name));
        by = "name";
      }
      if (!name && !model && !def) issues.push({ sev: "error", text: "No name, model or definition; row skipped." });
      else if (!match) issues.push({ sev: "warn", text: "No matching definition. It will be added as an unverified placeholder with no ports, weight or power." });
      const qRaw = pick(o, "qty");
      let qty = qRaw === "" ? 1 : Math.floor(+qRaw);
      if (!(qty >= 1)) {
        issues.push({ sev: "warn", text: `Quantity "${qRaw}" is not a number; using 1.` });
        qty = 1;
      }
      const rackTxt = pick(o, "rack");
      const rack = rackTxt ? racks.find((r) => low(rackCode(r)) === low(rackTxt) || low(r.name) === low(rackTxt) || low(`${rackCode(r)} \xB7 ${r.name}`) === low(rackTxt)) : null;
      if (rackTxt && !rack) issues.push({ sev: "warn", text: `Rack "${rackTxt}" is not in this show; it will be added without a rack.` });
      const ruTxt = pick(o, "ru");
      const ru = ruTxt === "" ? null : Math.floor(+ruTxt);
      if (ruTxt !== "" && !(ru >= 1)) issues.push({ sev: "warn", text: `Rack position "${ruTxt}" is not a number; first free space is used.` });
      if (rack && match && match.ru === 0) issues.push({ sev: "warn", text: `${match.name} is not rack-mounted; it will be added without a rack.` });
      const label2 = pick(o, "label");
      if (label2 && names.has(label2)) issues.push({ sev: "info", text: `"${label2}" is already used; the new one gets a number after it.` });
      if (match?.est) issues.push({ sev: "info", text: "The library marks this definition as estimated; verify before use." });
      return { i, name: name || match?.name || model || def, model, def, qty, matchId: match?.id ?? null, matchName: match?.name ?? null, by, rackId: rack?.id ?? null, rackTxt, ru: ru >= 1 ? ru : null, side: low(pick(o, "side")) === "rear" ? "rear" : "front", zone: pick(o, "zone"), label: label2, issues, skip: !name && !model && !def };
    });
    return { format: "rows", rows, summary: `${rows.filter((r) => !r.skip).length} row(s), ${rows.filter((r) => r.matchId).length} matched to a definition, ${rows.filter((r) => !r.skip && !r.matchId).length} unmatched` };
  }
  function placeholderProfile(row) {
    const slug = low(row.model || row.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
    return { id: `import-${slug}`, cat: "Imported", kind: "imported", name: row.name || row.model, model: row.model || "", ru: null, est: true, ports: { ins: [], outs: [], net: [] }, rows: [], notes: "Added by import with no matching library definition. Ports, rack units, weight and power are unknown; fill them in or replace this device." };
  }
  function applyImport(file, preview2, appLibrary2 = [], { choices = {}, skip = [], zone = "" } = {}) {
    if (!preview2 || preview2.error) return { error: preview2?.error ?? "Nothing to import." };
    if (preview2.format === "package") return applyPackage(file, preview2.pkg, { zone, origin: `import:${preview2.pkg.name}` });
    const entries = new Map(libraryEntries(file, appLibrary2).map((p) => [p.id, p]));
    const out = { devices: [], notes: [], placeholders: 0 };
    const skipSet = new Set(skip);
    for (const r of preview2.rows) {
      if (r.skip || skipSet.has(r.i)) continue;
      let profile = entries.get(choices[r.i] ?? r.matchId) ?? null;
      if (!profile) {
        profile = placeholderProfile(r);
        if (file.gearProfiles[profile.id]) profile = file.gearProfiles[profile.id];
        else out.placeholders++;
      }
      const res = addFromLibrary(file, { profile, qty: r.qty, rackId: r.rackId && profile.ru !== 0 ? r.rackId : null, ru: r.ru, side: r.side, zone: r.zone || zone, label: r.label, origin: "import" });
      if (res.error) out.notes.push(`Row ${r.i + 2} (${r.name}): ${res.error}`);
      out.devices.push(...res.added ?? []);
      out.notes.push(...(res.notes ?? []).map((n) => `Row ${r.i + 2}: ${n}`));
    }
    return out;
  }
  function venueKeyFor(file, { deviceId = null, rackId = null }) {
    if (rackId) return `rack:${rackId}`;
    const d = file.devices?.[deviceId];
    if (d?.rack?.rackId) return `rack:${d.rack.rackId}`;
    return deviceId ? `cam:${deviceId}` : null;
  }
  function zonePoint(file, zone) {
    const z = file.venue?.zones?.[zone];
    return z && Number.isFinite(z.x) && Number.isFinite(z.y) ? { x: Math.round(z.x), y: Math.round(z.y) } : null;
  }

  // src/production/eng/flow.js
  var flow_exports = {};
  __export(flow_exports, {
    buildFlow: () => buildFlow,
    edgeText: () => edgeText,
    flowEdges: () => flowEdges,
    resetLayout: () => resetLayout,
    setNodePos: () => setNodePos
  });
  var isPanel = (dev) => !!dev?.eng?.panelId;
  function linked(dev, portId) {
    return (dev?.links ?? []).filter((l) => l.a === portId || l.b === portId).map((l) => l.a === portId ? l.b : l.a);
  }
  function byPort(file) {
    const m = /* @__PURE__ */ new Map();
    for (const c of vals(file.cables)) for (const p of [c.source_port_id, c.destination_port_id]) m.set(p, [...m.get(p) ?? [], c]);
    return m;
  }
  var cableSignal = (file, c) => {
    const a = portSignal(file.ports?.[c.source_port_id]);
    return a !== "UNASSIGNED" ? a : portSignal(file.ports?.[c.destination_port_id]);
  };
  function flowEdges(file, { collapsePanels = true } = {}) {
    const idx = byPort(file);
    const devOf = (pid) => file.devices?.[file.ports?.[pid]?.deviceId];
    const edges = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (e) => {
      const k = e.cableIds.slice().sort().join("|");
      if (seen.has(k)) return;
      seen.add(k);
      edges.push(e);
    };
    for (const c of vals(file.cables)) {
      const a = devOf(c.source_port_id);
      const b = devOf(c.destination_port_id);
      if (!a || !b) continue;
      if (!collapsePanels || !isPanel(a) && !isPanel(b)) {
        push({ id: c.id, from: a.id, to: b.id, cableIds: [c.id], via: [], signal: cableSignal(file, c), tags: [c.cable_tag] });
        continue;
      }
      if (isPanel(a) && isPanel(b)) continue;
      const startAtSource = !isPanel(a);
      const startPort = startAtSource ? c.source_port_id : c.destination_port_id;
      let cur = c;
      let farPort = startAtSource ? c.destination_port_id : c.source_port_id;
      const chain = [c];
      const via = [];
      let ok = true;
      for (let hop = 0; hop < 20; hop++) {
        const d = devOf(farPort);
        if (!isPanel(d)) break;
        via.push(file.patchPanels?.[d.eng.panelId]?.code ?? d.label);
        const other = linked(d, farPort)[0];
        const next = other && (idx.get(other) ?? []).find((x2) => x2.id !== cur.id);
        if (!next) {
          ok = false;
          break;
        }
        chain.push(next);
        cur = next;
        farPort = next.source_port_id === other ? next.destination_port_id : next.source_port_id;
      }
      const end = devOf(farPort);
      const start = devOf(startPort);
      if (!ok || isPanel(end)) {
        const last = devOf(farPort);
        push({ id: chain.map((x2) => x2.id).join("+"), from: startAtSource ? start.id : last.id, to: startAtSource ? last.id : start.id, cableIds: chain.map((x2) => x2.id), via: via.slice(0, -1), signal: cableSignal(file, c), tags: chain.map((x2) => x2.cable_tag), open: true });
        continue;
      }
      push({ id: chain.map((x2) => x2.id).join("+"), from: startAtSource ? start.id : end.id, to: startAtSource ? end.id : start.id, cableIds: chain.map((x2) => x2.id), via, signal: cableSignal(file, c), tags: chain.map((x2) => x2.cable_tag) });
    }
    for (const e of edges) {
      const cs = e.cableIds.map((id) => file.cables[id]);
      e.status = cs.some((x2) => x2.deployment_status === "FAULT") ? "fault" : cs.every((x2) => x2.verification?.status === "verified" || workflowState(x2) === "VERIFIED") ? "verified" : "planned";
    }
    return edges;
  }
  function buildFlow(file, { collapsePanels = true, signal = "", rackId = "", excludePower = false } = {}) {
    let edges = flowEdges(file, { collapsePanels });
    if (signal) edges = edges.filter((e) => e.signal === signal);
    if (excludePower) edges = edges.filter((e) => e.signal !== "POWER");
    const inRack = (id) => file.devices[id]?.rack?.rackId === rackId;
    if (rackId) edges = edges.filter((e) => inRack(e.from) || inRack(e.to));
    const ids = new Set(edges.flatMap((e) => [e.from, e.to]));
    if (rackId) {
      for (const d of vals(file.devices)) if (inRack(d.id) && (!collapsePanels || !isPanel(d))) ids.add(d.id);
    }
    const out = new Map([...ids].map((id) => [id, []]));
    const inc = new Map([...ids].map((id) => [id, []]));
    for (const e of edges) {
      if (e.from === e.to) continue;
      out.get(e.from).push(e.to);
      inc.get(e.to).push(e.from);
    }
    const col = /* @__PURE__ */ new Map();
    const visiting = /* @__PURE__ */ new Set();
    const depth = (id) => {
      if (col.has(id)) return col.get(id);
      if (visiting.has(id)) return 0;
      visiting.add(id);
      const preds = inc.get(id).filter((p) => !visiting.has(p));
      const d = preds.length ? Math.max(...preds.map(depth)) + 1 : 0;
      visiting.delete(id);
      col.set(id, d);
      return d;
    };
    for (const id of ids) depth(id);
    const cols = /* @__PURE__ */ new Map();
    for (const id of ids) cols.set(col.get(id), [...cols.get(col.get(id)) ?? [], id]);
    const row = /* @__PURE__ */ new Map();
    for (const c of [...cols.keys()].sort((a, b) => a - b)) {
      const list = cols.get(c);
      const score = (id) => {
        const ps = inc.get(id).filter((p) => row.has(p));
        return ps.length ? ps.reduce((s, p) => s + row.get(p), 0) / ps.length : Infinity;
      };
      list.sort((a, b) => score(a) - score(b) || label(file, a).localeCompare(label(file, b), void 0, { numeric: true }));
      list.forEach((id, i) => row.set(id, i));
    }
    const saved = file.engineering?.layouts?.flow?.nodes ?? {};
    const nodes = [...ids].map((id) => {
      const d = file.devices[id];
      const auto = { x: 40 + col.get(id) * 240, y: 30 + row.get(id) * 76 };
      const s = saved[id];
      return { id, label: d.label, rack: d.rack?.rackId ? rackCode(file.racks[d.rack.rackId]) : "", panel: isPanel(d), col: col.get(id), row: row.get(id), x: s?.x ?? auto.x, y: s?.y ?? auto.y, moved: !!s, ins: inc.get(id).length, outs: out.get(id).length };
    });
    return { nodes, edges, cols: cols.size };
  }
  var label = (file, id) => file.devices[id]?.label ?? "";
  function setNodePos(file, id, x2, y) {
    if (!file.devices?.[id]) return { error: "That device is no longer in the show." };
    const L = eng(file).layouts;
    L.flow ?? (L.flow = { nodes: {} });
    L.flow.nodes[id] = { x: Math.round(x2), y: Math.round(y) };
    return { ok: true };
  }
  function resetLayout(file) {
    const L = eng(file).layouts;
    delete L.flow;
    log2(file, "flow", "layout reset");
    return { ok: true };
  }
  function edgeText(file, e) {
    return `${file.devices[e.from]?.label} \u2192 ${file.devices[e.to]?.label}: ${e.tags.join(" + ")}${e.via.length ? ` via ${e.via.join(", ")}` : ""}${e.open ? " (open)" : ""}`;
  }

  // src/production/eng/venueroute.js
  var venueroute_exports = {};
  __export(venueroute_exports, {
    LOOP_FT: () => LOOP_FT,
    OVERHEAD_FT: () => OVERHEAD_FT,
    SOURCE_NAME: () => SOURCE_NAME,
    STOCK: () => STOCK,
    STOCK_NAME: () => STOCK_NAME,
    applyLengths: () => applyLengths,
    cableRoute: () => cableRoute,
    clearCableRoute: () => clearCableRoute,
    connText: () => connText,
    endPoint: () => endPoint,
    isLedPlanRun: () => isLedPlanRun,
    lengthCsv: () => lengthCsv,
    lengthPlan: () => lengthPlan,
    measure: () => measure,
    placeOf: () => placeOf,
    requirement: () => requirement,
    routesFor: () => routesFor,
    setCableRoute: () => setCableRoute,
    setLengthLock: () => setLengthLock,
    stockClass: () => stockClass,
    suggestStock: () => suggestStock,
    venueKey: () => venueKey
  });
  var LOOP_FT = 5;
  var OVERHEAD_FT = 40;
  var STOCK = {
    soca: [25, 50, 75, 100, 125, 150, 175, 200, 250],
    fibre: [50, 75, 100, 125, 150, 200, 250, 300, 500],
    ether: [3, 5, 10, 15, 25, 50, 75, 100, 150, 200, 250, 300],
    smpte: [100, 150, 200, 250, 300, 500, 750, 1e3],
    motor: [10, 25, 50, 75, 100, 125, 150, 200],
    gen: [3, 6, 10, 15, 25, 50, 75, 100, 150, 200, 250, 300]
  };
  var STOCK_NAME = { soca: "Socapex", fibre: "Fiber", ether: "Ethernet / etherCON", smpte: "SMPTE hybrid", motor: "Motor", gen: "General" };
  var venueKey = (f) => `${String(f.show?.venueName ?? "").trim().toLowerCase()}|${f.venue?.template ?? ""}`;
  function stockClass(f, c) {
    const A3 = f.ports?.[c.source_port_id];
    const B = f.ports?.[c.destination_port_id];
    const t = `${c.cable_type_model ?? ""} ${A3?.connector ?? ""} ${B?.connector ?? ""}`;
    if (c.signal_layer === "POWER" || /soca/i.test(t)) return "soca";
    if (/smpte|hybrid/i.test(t)) return "smpte";
    if (/fib|optic|tac\b|\bLC\b/i.test(t)) return "fibre";
    if (/ether|cat ?\d|rj-?45/i.test(t)) return "ether";
    return "gen";
  }
  function suggestStock(cls, need) {
    if (need == null) return null;
    const ft = (STOCK[cls] ?? STOCK.gen).find((x2) => x2 >= need);
    return ft != null ? { ft, standard: true } : { ft: Math.ceil(need / 25) * 25, standard: false };
  }
  function requirement(routeFt, { loopFt = LOOP_FT, slackPct = 0 } = {}) {
    if (routeFt == null || !Number.isFinite(routeFt)) return null;
    const exact = Math.round((routeFt * (1 + (slackPct || 0) / 100) + 2 * loopFt) * 100) / 100;
    return { exact, need: Math.ceil(exact - 1e-9), loopFt, slackPct: slackPct || 0 };
  }
  var WALLISH = /* @__PURE__ */ new Set(["led", "imag", "delay"]);
  function placeOf(f, dev) {
    if (!dev) return null;
    const P2 = f.venue?.pieces ?? [];
    const rack = dev.rack?.rackId ? f.racks?.[dev.rack.rackId] : null;
    if (rack) {
      const p = P2.find((x2) => x2.rackId === rack.id);
      if (p) return { piece: p, how: "rack", estimate: false, name: p.name ?? rack.name };
    }
    const own = P2.find((x2) => x2.deviceId === dev.id);
    if (own) return { piece: own, how: "device", estimate: false, name: own.name ?? dev.label };
    const wall = vals(f.ledWalls).find((w) => w.name === dev.label);
    const wp = wall ? P2.find((x2) => x2.wallId === wall.id) : null;
    if (wp) return { piece: wp, how: "wall", estimate: false, name: wp.name ?? wall.name };
    const zone = dev.zone ?? rack?.zone ?? null;
    if (zone) {
      const zp = P2.find((x2) => x2.zone === zone);
      if (zp) return { piece: zp, how: "zone", estimate: true, name: `${zp.name ?? zone} (zone)` };
      const z = f.venue?.zones?.[zone];
      if (z && Number.isFinite(z.x) && Number.isFinite(z.y)) return { piece: { id: `zone:${zone}`, kind: "zone", x: z.x, y: z.y, z: 0, h: 4 }, how: "zone", estimate: true, name: `${zone} (zone)` };
    }
    return null;
  }
  function endPoint(p, isDst = false) {
    if (!p) return null;
    if (isDst && WALLISH.has(p.kind)) return { x: p.x, y: p.y + (p.d ?? 1.5) / 2 + 0.5, zIn: (p.z ?? 0) + (p.h ?? 0), zFoot: 0 };
    return { x: p.x, y: p.y, zIn: (p.z ?? 0) + Math.min(p.h ?? 4, 4) / 2, zFoot: p.z && p.kind !== "rack" ? p.z : 0 };
  }
  function routesFor(f) {
    return f.engineering?.routes?.[venueKey(f)] ?? {};
  }
  function cableRoute(f, cid) {
    return routesFor(f)[cid] ?? null;
  }
  function setCableRoute(f, cid, patch) {
    var _a;
    const c = f.cables?.[cid];
    if (!c) return { error: "That cable is no longer in the show." };
    if (isLedPlanRun(c)) return { error: `${c.cable_tag} is an LED run; route it in the venue cable plan.` };
    const e = eng(f);
    e.routes ?? (e.routes = {});
    const k = venueKey(f);
    (_a = e.routes)[k] ?? (_a[k] = {});
    const cur = e.routes[k][cid] ?? { pts: [], mode: "floor" };
    const next = { ...cur, ...patch, at: now2() };
    if (next.pts) next.pts = next.pts.filter((p) => Number.isFinite(+p.x) && Number.isFinite(+p.y)).map((p) => ({ x: Math.round(+p.x * 10) / 10, y: Math.round(+p.y * 10) / 10, ...p.z != null && p.z !== "" ? { z: +p.z } : {} }));
    if (next.measured === "" || next.measured == null || !Number.isFinite(+next.measured)) delete next.measured;
    else next.measured = Math.round(+next.measured * 10) / 10;
    if (next.slackPct != null) next.slackPct = Math.max(0, Math.min(50, +next.slackPct || 0));
    e.routes[k][cid] = next;
    log2(f, "route", `${c.cable_tag}: route ${next.mode}${next.pts?.length ? `, ${next.pts.length} waypoint(s)` : ""}${next.measured != null ? `, measured ${next.measured} ft` : ""}`);
    return { ok: true };
  }
  function clearCableRoute(f, cid) {
    const k = venueKey(f);
    const r = f.engineering?.routes?.[k];
    if (r?.[cid]) {
      delete r[cid];
      log2(f, "route", `${f.cables?.[cid]?.cable_tag ?? cid}: route cleared`);
    }
  }
  var isLedPlanRun = (c) => /^led:/.test(String(c?.origin ?? ""));
  function loomOf(f, cid) {
    for (const L of vals(f.looms)) for (const m of vals(L.members)) if (m.ref?.kind === "cable" && m.ref.id === cid) return L;
    return null;
  }
  function polyline(A3, Z, pts, mode, h2) {
    const H = mode === "overhead" ? Math.max(h2 ?? OVERHEAD_FT, Z.zIn ?? 0) : 0;
    const pp = [[A3.x, A3.y, A3.zIn], [A3.x, A3.y, mode === "overhead" ? H : A3.zFoot]];
    for (const q2 of pts) pp.push([q2.x, q2.y, q2.z != null ? +q2.z : H]);
    pp.push([Z.x, Z.y, mode === "overhead" ? H : 0], [Z.x, Z.y, Z.zIn]);
    let d = 0;
    for (let i = 1; i < pp.length; i++) d += Math.hypot(pp[i][0] - pp[i - 1][0], pp[i][1] - pp[i - 1][1], pp[i][2] - pp[i - 1][2]);
    return { len: Math.round(d * 10) / 10, pts3: pp };
  }
  function measure(f, c) {
    const da = deviceOfPort(f, c.source_port_id);
    const db = deviceOfPort(f, c.destination_port_id);
    const a = placeOf(f, da);
    const b = placeOf(f, db);
    const out = { a, b, missing: [], source: null, routeFt: null, estimate: false, pts: [], mode: "floor", h: null, slackPct: 0 };
    if (isLedPlanRun(c)) return { ...out, source: "led-plan" };
    const r = cableRoute(f, c.id);
    if (r) Object.assign(out, { pts: r.pts ?? [], mode: r.mode ?? "floor", h: r.h ?? null, slackPct: r.slackPct ?? 0 });
    if (r?.measured != null) return { ...out, source: "measured", routeFt: r.measured };
    if (!a) out.missing.push(da?.label ?? "From end");
    if (!b) out.missing.push(db?.label ?? "To end");
    const L = loomOf(f, c.id);
    const lr = L ? f.venue?.loomRoutes?.[`${L.id}|${venueKey(f)}`] : null;
    if (lr) {
      const P2 = f.venue?.pieces ?? [];
      const pa = lr.start ? P2.find((p) => p.id === lr.start) : a?.piece;
      const pz = lr.end ? P2.find((p) => p.id === lr.end) : b?.piece;
      if (Number.isFinite(lr.measured?.end)) return { ...out, source: "loom", loom: L.code, routeFt: lr.measured.end, estimate: false };
      if (pa && pz) {
        const g2 = polyline(endPoint(pa), endPoint(pz, true), (lr.pts ?? []).filter((q2) => q2.x != null && q2.y != null), lr.mode ?? "floor", lr.h);
        return { ...out, source: "loom", loom: L.code, routeFt: g2.len, pts3: g2.pts3, mode: lr.mode ?? "floor", estimate: !!(a?.estimate || b?.estimate) && !lr.start };
      }
    }
    if (!a || !b) return out;
    const A3 = endPoint(a.piece);
    const Z = endPoint(b.piece, true);
    if (r && (r.pts?.length || r.mode === "overhead")) {
      const g2 = polyline(A3, Z, r.pts ?? [], r.mode, r.h);
      return { ...out, source: "route", routeFt: g2.len, pts3: g2.pts3, estimate: a.estimate || b.estimate };
    }
    const g = polyline(A3, Z, [{ x: Z.x, y: A3.y }], "floor");
    return { ...out, source: "estimate", routeFt: g.len, pts3: g.pts3, estimate: true };
  }
  function lengthPlan(f, { includeInternal = false, loopFt = LOOP_FT } = {}) {
    const rows = [];
    for (const c of vals(f.cables)) {
      const kind = cableKind(f, c).kind;
      if (kind === "internal" && !includeInternal) continue;
      const m = measure(f, c);
      const cls = stockClass(f, c);
      const req = m.routeFt == null ? null : requirement(m.routeFt, { loopFt, slackPct: m.slackPct });
      const stock = req ? suggestStock(cls, req.need) : null;
      const current = lengthFt(c);
      let status;
      if (m.source === "led-plan") status = "led-plan";
      else if (!req) status = "unplaced";
      else if (current == null) status = "unset";
      else if (current < req.need) status = "short";
      else status = "ok";
      rows.push({
        id: c.id,
        tag: c.cable_tag,
        kind,
        cls,
        m,
        req,
        stock,
        current,
        status,
        from: portName(f, c.source_port_id),
        to: portName(f, c.destination_port_id),
        locked: !!c.length_locked,
        recorded: c.route_need_ft ?? null,
        changes: !!req && !c.length_locked && m.source !== "led-plan" && (c.route_need_ft !== req.need || current == null || current < req.need)
      });
    }
    return rows.sort((x2, y) => String(x2.tag).localeCompare(String(y.tag), void 0, { numeric: true }));
  }
  function applyLengths(f, ids, { by = "" } = {}) {
    const want = new Set(ids);
    const changed = [];
    const skipped = [];
    for (const r of lengthPlan(f, { includeInternal: true })) {
      if (!want.has(r.id)) continue;
      const c = f.cables[r.id];
      if (r.status === "led-plan") {
        skipped.push({ id: r.id, tag: r.tag, why: "LED run: measured in the venue cable plan" });
        continue;
      }
      if (!r.req) {
        skipped.push({ id: r.id, tag: r.tag, why: "no position in the venue for one end" });
        continue;
      }
      if (c.length_locked) {
        skipped.push({ id: r.id, tag: r.tag, why: "length is locked" });
        continue;
      }
      const before = { ft: r.current, need: c.route_need_ft ?? null };
      c.route_need_ft = r.req.need;
      c.route_src = r.m.source;
      if (r.m.estimate) c.route_est = true;
      else delete c.route_est;
      if (r.current == null || r.current < r.req.need) {
        c.length_feet = r.stock.ft;
        if (r.m.estimate) c.length_est = true;
        else delete c.length_est;
        const L = c.loomId ? f.looms?.[c.loomId] : null;
        const mem = L ? vals(L.members).find((m) => m.ref?.kind === "cable" && m.ref.id === c.id) : null;
        if (mem) {
          L.stock ?? (L.stock = {});
          L.stock[mem.id] = { ft: r.stock.ft, type: c.cable_type_model || "(cable type not recorded)", at: now2() };
        }
      }
      c.updated_at = now2();
      changed.push({ id: r.id, tag: r.tag, before, after: { ft: lengthFt(c), need: c.route_need_ft } });
    }
    if (changed.length) log2(f, "lengths", `${changed.length} cable length(s) from venue routes${by ? ` by ${by}` : ""}: ${changed.map((x2) => `${x2.tag} ${x2.before.ft ?? "\u2014"}\u2192${x2.after.ft} ft`).join(", ")}`);
    return { changed, skipped };
  }
  function setLengthLock(f, cid, locked) {
    const c = f.cables?.[cid];
    if (!c) return;
    if (locked) c.length_locked = true;
    else delete c.length_locked;
    log2(f, "lengths", `${c.cable_tag}: length ${locked ? "locked" : "unlocked"}`);
  }
  var SOURCE_NAME = { measured: "Measured on site", loom: "Loom route", route: "Drawn route", estimate: "Estimate (no route drawn)", "led-plan": "LED cable plan" };
  var connText = (f, pid) => normConnector(f.ports?.[pid]?.connector) || "";
  function lengthCsv(f, rows = lengthPlan(f)) {
    const esc = (v) => /[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? "");
    const head = ["Cable", "From", "To", "Class", "Route source", "Route ft", "Slack %", "Loops ft", "Need ft", "Suggested stock ft", "Current ft", "Status", "Estimate"];
    const lines = rows.map((r) => [r.tag, r.from, r.to, STOCK_NAME[r.cls], SOURCE_NAME[r.m.source] ?? "No position", r.m.routeFt ?? "", r.req?.slackPct ?? "", r.req ? 2 * r.req.loopFt : "", r.req?.need ?? "", r.stock?.ft ?? "", r.current ?? "", r.status, r.m.estimate ? "yes" : ""].map(esc).join(","));
    return [head.join(","), ...lines].join("\n");
  }

  // src/production/eng/qr.js
  var qr_exports = {};
  __export(qr_exports, {
    qrMatrix: () => qrMatrix,
    qrPdfOps: () => qrPdfOps,
    qrSvg: () => qrSvg
  });
  var import_qrcode_generator = __toESM(require_qrcode(), 1);
  function qrMatrix(text, ecc = "M") {
    const s = String(text ?? "").replace(/[^\x20-\x7e]/g, "?");
    const q2 = (0, import_qrcode_generator.default)(0, ecc);
    q2.addData(s, "Byte");
    q2.make();
    const n = q2.getModuleCount();
    return { size: n, dark: (r, c) => q2.isDark(r, c), text: s };
  }
  function qrSvg(text, { px = 3, margin = 4, ecc = "M" } = {}) {
    const m = qrMatrix(text, ecc);
    const W = (m.size + 2 * margin) * px;
    let d = "";
    for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.dark(r, c)) d += `M${(c + margin) * px} ${(r + margin) * px}h${px}v${px}h-${px}z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" shape-rendering="crispEdges"><rect width="${W}" height="${W}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  function qrPdfOps(text, x2, yTop, size, { margin = 2, ecc = "M" } = {}) {
    const m = qrMatrix(text, ecc);
    const u = size / (m.size + 2 * margin);
    const f = (v) => Math.round(v * 1e3) / 1e3;
    let ops = "0 g\n";
    for (let r = 0; r < m.size; r++) {
      let c = 0;
      while (c < m.size) {
        if (!m.dark(r, c)) {
          c++;
          continue;
        }
        let e = c;
        while (e < m.size && m.dark(r, e)) e++;
        ops += `${f(x2 + (c + margin) * u)} ${f(yTop - (r + margin + 1) * u)} ${f((e - c) * u)} ${f(u)} re
`;
        c = e;
      }
    }
    return ops + "f\n";
  }

  // src/production/eng/pdf.js
  var pdf_exports = {};
  __export(pdf_exports, {
    PAGE: () => PAGE,
    PdfDoc: () => PdfDoc,
    pdfText: () => pdfText,
    tablesPdf: () => tablesPdf,
    wrap: () => wrap
  });
  var PAGE = { letterPortrait: [612, 792], letterLandscape: [792, 612] };
  var WIN = { "\u2022": 149, "\u2013": 150, "\u2014": 151, "\u2018": 145, "\u2019": 146, "\u201C": 147, "\u201D": 148, "\u2026": 133, "\u20AC": 128 };
  var SUB = { "\u2192": "->", "\u2190": "<-", "\u25B8": ">", "\u25C2": "<", "\u2032": "'", "\u2033": '"', "\u2265": ">=", "\u2264": "<=", "\u2713": "v", "\xA0": " " };
  function pdfText(s) {
    let out = "";
    for (const ch of String(s ?? "")) {
      if (SUB[ch]) {
        out += SUB[ch];
        continue;
      }
      const code = WIN[ch] ?? ch.codePointAt(0);
      if (code > 255) {
        out += "?";
        continue;
      }
      const c = String.fromCharCode(code);
      out += c === "(" || c === ")" || c === "\\" ? "\\" + c : code < 32 ? " " : c;
    }
    return out;
  }
  var FONTS = { mono: "/F1", bold: "/F2", sans: "/F3", monoBold: "/F4" };
  var r3 = (v) => Math.round(v * 1e3) / 1e3;
  var PdfDoc = class {
    constructor({ size = PAGE.letterLandscape, title = "" } = {}) {
      this.size = size;
      this.title = title;
      this.pages = [];
    }
    page(size = this.size) {
      const p = { size, ops: [] };
      this.pages.push(p);
      this.cur = p;
      return p;
    }
    text(x2, y, s, { font = "sans", size = 9, gray = 0 } = {}) {
      this.cur.ops.push(`BT ${FONTS[font]} ${size} Tf ${gray} g ${r3(x2)} ${r3(y)} Td (${pdfText(s)}) Tj ET`);
    }
    rect(x2, y, w, h2, { fill = null, stroke = 0, lw = 0.5 } = {}) {
      const ops = [`${lw} w`];
      if (fill != null) ops.push(`${fill} g`);
      if (stroke != null) ops.push(`${stroke} G`);
      ops.push(`${r3(x2)} ${r3(y)} ${r3(w)} ${r3(h2)} re ${fill != null && stroke != null ? "B" : fill != null ? "f" : "S"}`);
      this.cur.ops.push(ops.join(" "));
    }
    line(x1, y1, x2, y2, { lw = 0.5, gray = 0, dash = null } = {}) {
      this.cur.ops.push(`${lw} w ${gray} G ${dash ? `[${dash}] 0 d` : "[] 0 d"} ${r3(x1)} ${r3(y1)} m ${r3(x2)} ${r3(y2)} l S [] 0 d`);
    }
    raw(ops) {
      this.cur.ops.push(ops);
    }
    bytes() {
      const objs = [];
      const add = (s) => (objs.push(s), objs.length);
      const catalog = add(null);
      const pagesId = add(null);
      const fonts = [["Courier"], ["Helvetica-Bold"], ["Helvetica"], ["Courier-Bold"]].map(([n]) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
      const res = `<< /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R /F4 ${fonts[3]} 0 R >> >>`;
      const kids = [];
      for (const p of this.pages) {
        const body = p.ops.join("\n");
        const content = add(`<< /Length ${latin1Len(body)} >>
stream
${body}
endstream`);
        kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${p.size[0]} ${p.size[1]}] /Resources ${res} /Contents ${content} 0 R >>`));
      }
      objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
      objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
      const info = add(`<< /Title (${pdfText(this.title)}) /Producer (GENLOCK) >>`);
      let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
      const offs = [];
      objs.forEach((o, i) => {
        offs.push(latin1Len(out));
        out += `${i + 1} 0 obj
${o}
endobj
`;
      });
      const xref = latin1Len(out);
      out += `xref
0 ${objs.length + 1}
0000000000 65535 f 
${offs.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}`;
      out += `trailer
<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>
startxref
${xref}
%%EOF
`;
      const u8 = new Uint8Array(out.length);
      for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
      return u8;
    }
  };
  var latin1Len = (s) => s.length;
  var MONO = 0.6;
  function wrap(s, n) {
    const out = [];
    for (const para of String(s ?? "").split("\n")) {
      let rest = para;
      while (rest.length > n) {
        let k = rest.lastIndexOf(" ", n);
        if (k < n * 0.4) k = n;
        out.push(rest.slice(0, k).trimEnd());
        rest = rest.slice(k).trimStart();
      }
      out.push(rest);
    }
    return out;
  }
  function tablesPdf({ show, title, revision, date, draft }, sections, { size = PAGE.letterLandscape, font = 7 } = {}) {
    const doc = new PdfDoc({ size, title: `${show} - ${title}` });
    const [W, H] = size;
    const M = 30;
    const cw = font * MONO;
    const lh = font + 2.2;
    let y = 0;
    const pages = [];
    const newPage = () => {
      const p = doc.page();
      pages.push(p);
      doc.text(M, H - M, show, { font: "bold", size: 11 });
      doc.text(M + 0, H - M - 13, title, { font: "sans", size: 9 });
      const rv = `${revision} \xB7 ${date}${draft ? " \xB7 DRAFT" : ""}`;
      doc.text(W - M - rv.length * 9 * 0.5, H - M, rv, { font: "sans", size: 9, gray: draft ? 0.25 : 0 });
      doc.line(M, H - M - 18, W - M, H - M - 18, { lw: 1 });
      y = H - M - 32;
    };
    newPage();
    for (const s of sections) {
      const rows = s.rows?.length ? s.rows : [["(nothing)"]];
      const head = rows[0];
      const body = rows.slice(1);
      const avail = Math.floor((W - 2 * M) / cw);
      let widths = head.map((h2, i) => Math.max(...String(h2).split(/\s+/).map((w) => w.length), ...body.map((r) => String(r[i] ?? "").length), 1) + 1);
      widths = widths.map((w) => Math.min(w, 60));
      while (widths.reduce((a, b) => a + b, 0) > avail) {
        const i = widths.indexOf(Math.max(...widths));
        if (widths[i] <= 6) break;
        widths[i]--;
      }
      const drawRow = (r, bold) => {
        const cells = head.map((_, i) => wrap(String(r[i] ?? ""), Math.max(1, widths[i] - 1)));
        const n = Math.max(...cells.map((c) => c.length));
        return { n, draw: () => {
          let x2 = M;
          if (bold) doc.rect(M, y - (n - 1) * lh - 2.5, W - 2 * M, n * lh + 1, { fill: 0.9, stroke: null });
          cells.forEach((c, i) => {
            c.forEach((ln, k) => doc.text(x2 + 1, y - k * lh, ln, { font: bold ? "monoBold" : "mono", size: font }));
            x2 += widths[i] * cw;
          });
          y -= n * lh;
          doc.line(M, y + lh - 2.5, W - 2 * M + M, y + lh - 2.5, { lw: 0.2, gray: 0.7 });
        } };
      };
      const need = (n) => y - n * lh < M + 20;
      if (need(4)) newPage();
      doc.text(M, y, s.heading, { font: "bold", size: 10 });
      y -= 14;
      if (s.note) {
        for (const ln of wrap(s.note, Math.floor((W - 2 * M) / (8 * 0.5)))) {
          doc.text(M, y, ln, { font: "sans", size: 8, gray: 0.3 });
          y -= 10;
        }
        y -= 2;
      }
      let hr = drawRow(head, true);
      hr.draw();
      for (const r of body) {
        const row = drawRow(r, false);
        if (need(row.n)) {
          newPage();
          doc.text(M, y, `${s.heading} (continued)`, { font: "bold", size: 10 });
          y -= 14;
          hr = drawRow(head, true);
          hr.draw();
        }
        row.draw();
      }
      y -= 12;
    }
    const N = pages.length;
    pages.forEach((p, i) => {
      doc.cur = p;
      doc.line(M, M - 4, W - M, M - 4, { lw: 0.5, gray: 0.5 });
      doc.text(M, M - 14, `${show} \xB7 ${title} \xB7 ${revision}`, { size: 7, gray: 0.3 });
      const pg = `Page ${i + 1} of ${N}`;
      doc.text(W - M - pg.length * 7 * 0.5, M - 14, pg, { size: 7, gray: 0.3 });
    });
    return doc.bytes();
  }

  // src/production/eng/labels.js
  var labels_exports = {};
  __export(labels_exports, {
    KINDS: () => KINDS,
    LAYOUTS: () => LAYOUTS,
    buildLabels: () => buildLabels,
    labelsCsv: () => labelsCsv,
    labelsHtml: () => labelsHtml,
    labelsPdf: () => labelsPdf,
    qrPayload: () => qrPayload,
    resolveCode: () => resolveCode,
    scanLink: () => scanLink
  });
  var KINDS = { cable: "Cable ends", loom: "Loom ends", leg: "Loom legs", case: "Cases", rack: "Racks" };
  var LAYOUTS = {
    sheet30: { name: "Letter sheet, 30 per page (2.625 \xD7 1 in, Avery 5160 / 8160 size)", page: PAGE.letterPortrait, w: 189, h: 72, cols: 3, rows: 10, left: 13.5, top: 36, dx: 198, dy: 72 },
    roll2x1: { name: "Roll, 2 \xD7 1 in (one label per page)", page: [144, 72], w: 144, h: 72, cols: 1, rows: 1, left: 0, top: 0, dx: 144, dy: 72 },
    roll4x2: { name: "Roll, 4 \xD7 2 in (one label per page)", page: [288, 144], w: 288, h: 144, cols: 1, rows: 1, left: 0, top: 0, dx: 288, dy: 144 }
  };
  function scanLink(base, f, code) {
    return `${String(base ?? "").replace(/#.*$/, "")}#/production/scan?s=${encodeURIComponent(f.show?.id ?? "")}&c=${encodeURIComponent(code)}`;
  }
  function qrPayload(f, code, { qr = "link", base = "" } = {}) {
    if (qr === "none") return null;
    if (qr === "code" || !base) return `GENLOCK ${code}`;
    return scanLink(base, f, code);
  }
  var byCode = (a, b) => String(a.code).localeCompare(String(b.code), void 0, { numeric: true });
  function buildLabels(f, { kinds = ["cable"], qr = "link", base = "", filter = null } = {}) {
    const out = [];
    const want = new Set(kinds);
    const ok = (code) => !filter || filter(code);
    if (want.has("cable")) {
      for (const c of vals(f.cables).sort((a, b) => byCode({ code: a.cable_tag }, { code: b.cable_tag }))) {
        if (!ok(c.cable_tag)) continue;
        for (const end of ["A", "B"]) {
          const l = cableLabel(f, c, end);
          out.push({ kind: "cable", id: c.id, code: c.cable_tag, end, title: c.cable_tag, sub: l.line1.includes(" | ") ? l.line1.split(" | ").slice(1).join(" | ") : "", lines: [l.here, l.to, l.spec, c.loom ? `LOOM ${c.loom}` : ""].filter(Boolean), qr: qrPayload(f, c.cable_tag, { qr, base }) });
        }
      }
    }
    for (const L of loomList(f)) {
      if (!ok(L.code)) continue;
      const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] })).filter((z) => z.c);
      const kase = L.caseId ? caseLabel(f, L.caseId) : "no case";
      if (want.has("loom")) {
        const froms = [...new Set(ms.map((z) => portLocation(f, z.c.source_port_id).split(" / ")[0]))];
        const tos = [...new Set(ms.map((z) => portLocation(f, z.c.destination_port_id).split(" / ")[0]))];
        for (const end of ["A", "B"]) out.push({ kind: "loom", id: L.id, code: L.code, end, title: L.code, sub: L.name ?? "", lines: [`${end} END \xB7 ${end === "A" ? froms.join(", ") : tos.join(", ")}`, `${end === "A" ? "TO" : "FROM"} ${end === "A" ? tos.join(", ") : froms.join(", ")}`, `${ms.length} legs \xB7 ${kase}`], qr: qrPayload(f, L.code, { qr, base }) });
      }
      if (want.has("leg")) {
        for (const { m, c } of ms.sort((a, b) => String(a.m.code ?? "").localeCompare(String(b.m.code ?? ""), void 0, { numeric: true }))) {
          const code = m.code ?? `${L.code} ${c.cable_tag}`;
          for (const end of ["A", "B"]) out.push({ kind: "leg", id: c.id, code, end, title: code, sub: c.cable_tag, lines: [`HERE: ${portLocation(f, end === "A" ? c.source_port_id : c.destination_port_id)}`, `TO:   ${portLocation(f, end === "A" ? c.destination_port_id : c.source_port_id)}`], qr: qrPayload(f, c.cable_tag, { qr, base }) });
        }
      }
    }
    if (want.has("case")) {
      for (const k of f.truck?.cases ?? []) {
        const code = k.code ?? caseLabel(f, k.id);
        if (!ok(code)) continue;
        const looms = vals(f.looms).filter((L) => L.caseId === k.id).map((L) => L.code);
        const cables = vals(f.cables).filter((c) => c.case_id === k.id && !c.loomId).length;
        const pl = placementOf(f, k.id);
        out.push({ kind: "case", id: k.id, code, title: code, sub: k.code ? k.name : k.dept ?? "", lines: [looms.length ? `LOOMS ${looms.join(" ")}` : "", cables ? `${cables} loose cable(s)` : "", pl ? `${pl.truckName} \xB7 stack ${pl.stack} \xB7 level ${pl.level}` : "not on a truck yet", k.dept ? `DEPT ${String(k.dept).toUpperCase()}` : ""].filter(Boolean), qr: qrPayload(f, code, { qr, base }) });
      }
    }
    if (want.has("rack")) {
      for (const r of vals(f.racks)) {
        const code = rackCode(r);
        if (!ok(code)) continue;
        out.push({ kind: "rack", id: r.id, code, title: code, sub: r.name, lines: [`${r.ru} RU${r.zone ? ` \xB7 ${r.zone}` : ""}`, r.caseProfile ?? ""].filter(Boolean), qr: qrPayload(f, code, { qr, base }) });
      }
    }
    return out;
  }
  var fit = (s, n) => s.length > n ? s.slice(0, Math.max(1, n - 1)) + "~" : s;
  function labelsPdf(f, labels, layoutId = "sheet30") {
    const L = LAYOUTS[layoutId] ?? LAYOUTS.sheet30;
    const doc = new PdfDoc({ size: L.page, title: `${f.show?.name ?? "Show"} labels` });
    const per = L.cols * L.rows;
    labels.forEach((lb, i) => {
      if (i % per === 0) doc.page(L.page);
      const k = i % per;
      const x0 = L.left + k % L.cols * L.dx;
      const yTop = L.page[1] - L.top - Math.floor(k / L.cols) * L.dy;
      const pad2 = Math.max(4, L.h * 0.07);
      const qs = lb.qr ? L.h - 2 * pad2 : 0;
      if (lb.qr) doc.raw(qrPdfOps(lb.qr, x0 + L.w - pad2 - qs, yTop - pad2, qs, { margin: 1 }));
      if (L.cols > 1) doc.rect(x0 + 1, yTop - L.h + 1, L.w - 2, L.h - 2, { stroke: 0.85, lw: 0.3 });
      const tw = L.w - 2 * pad2 - (qs ? qs + pad2 : 0);
      const big = Math.min(L.h * 0.26, tw / Math.max(4, lb.title.length * 0.62));
      let y = yTop - pad2 - big * 0.8;
      doc.text(x0 + pad2, y, lb.title + (lb.end ? `  ${lb.end}` : ""), { font: "bold", size: big });
      const small = Math.max(4.5, Math.min(L.h * 0.095, 8));
      y -= small + 3;
      for (const ln of [lb.sub, ...lb.lines].filter(Boolean)) {
        if (y < yTop - L.h + pad2) break;
        const sz = Math.max(4.5, Math.min(small, tw / (ln.length * 0.6)));
        doc.text(x0 + pad2, y, fit(ln, Math.floor(tw / (sz * 0.6))), { font: "mono", size: sz });
        y -= small + 1.2;
      }
    });
    if (!labels.length) {
      doc.page(L.page);
      doc.text(20, L.page[1] - 30, "No labels for this selection.", { size: 10 });
    }
    return doc.bytes();
  }
  function labelsHtml(f, labels) {
    const cells = labels.map((lb) => `<div class="lb"><div class="t"><b>${xmlEsc(lb.title)}${lb.end ? ` <small>${lb.end}</small>` : ""}</b>${lb.sub ? `<div>${xmlEsc(lb.sub)}</div>` : ""}${lb.lines.map((l) => `<div class="m">${xmlEsc(l)}</div>`).join("")}</div>${lb.qr ? `<div class="q">${qrSvg(lb.qr, { px: 2, margin: 2 })}</div>` : ""}</div>`).join("");
    return `<!doctype html><html><head><meta charset="utf-8"><title>${xmlEsc(f.show?.name ?? "")} labels</title><style>body{font:10px Arial,sans-serif;margin:8mm}.g{display:grid;grid-template-columns:repeat(3,66.7mm);gap:0 3.2mm}.lb{display:flex;justify-content:space-between;height:25.4mm;border:1px dashed #bbb;padding:1.5mm;box-sizing:border-box;overflow:hidden}.t b{font-size:14px}.m{font:8px monospace;white-space:nowrap}.q svg{height:21mm;width:21mm}</style></head><body><div class="g">${cells}</div></body></html>`;
  }
  function labelsCsv(labels) {
    return [["Kind", "Code", "End", "Title", "Sub", "Line 1", "Line 2", "Line 3", "Line 4", "QR"], ...labels.map((l) => [l.kind, l.code, l.end ?? "", l.title, l.sub ?? "", ...[0, 1, 2, 3].map((i) => l.lines[i] ?? ""), l.qr ?? ""])];
  }
  function resolveCode(f, code) {
    const c = String(code ?? "").trim();
    const lc = c.toLowerCase();
    const out = [];
    for (const cb of vals(f.cables)) if (String(cb.cable_tag).toLowerCase() === lc) out.push({ kind: "cable", id: cb.id, code: cb.cable_tag });
    for (const L of vals(f.looms)) {
      if (String(L.code).toLowerCase() === lc) out.push({ kind: "loom", id: L.id, code: L.code });
      for (const m of vals(L.members)) if (String(m.code ?? "").toLowerCase() === lc && m.ref?.kind === "cable") out.push({ kind: "cable", id: m.ref.id, code: m.code, loom: L.code });
    }
    for (const k of f.truck?.cases ?? []) if (String(k.code ?? "").toLowerCase() === lc) out.push({ kind: "case", id: k.id, code: k.code });
    for (const r of vals(f.racks)) if (rackCode(r).toLowerCase() === lc) out.push({ kind: "rack", id: r.id, code: rackCode(r) });
    for (const p of vals(f.patchPanels)) if (String(p.code ?? "").toLowerCase() === lc) out.push({ kind: "panel", id: p.id, code: p.code });
    return out;
  }

  // src/production/eng/exports.js
  var exports_exports2 = {};
  __export(exports_exports2, {
    fileBase: () => fileBase,
    findingRows: () => findingRows,
    issuedSchedulePdf: () => issuedSchedulePdf,
    issuedScheduleRows: () => issuedScheduleRows,
    lengthRows: () => lengthRows,
    loomRows: () => loomRows,
    packRows: () => packRows,
    revStamp: () => revStamp,
    revisionRows: () => revisionRows,
    showHtml: () => showHtml,
    showJson: () => showJson,
    showPdf: () => showPdf,
    showSections: () => showSections,
    showWorkbook: () => showWorkbook,
    showZip: () => showZip,
    summaryRows: () => summaryRows
  });
  function revStamp(f, at = /* @__PURE__ */ new Date()) {
    const r = latest(f);
    const date = at.toISOString().slice(0, 10);
    if (!r) return { tag: `DRAFT-${date}`, revision: "Not issued (working copy)", draft: true, date, no: null };
    const changes = compare(f, r.no)?.total ?? 0;
    return changes ? { tag: `Rev${r.no}+changes-${date}`, revision: `Rev ${r.no} + ${changes} unissued change(s)`, draft: true, date, no: r.no, changes } : { tag: `Rev${r.no}`, revision: `Rev ${r.no}${r.label && r.label !== `Rev ${r.no}` ? ` (${r.label})` : ""}`, draft: false, date: new Date(r.issuedAt).toISOString().slice(0, 10), no: r.no };
  }
  var fileBase = (f, st) => `${String(f.show?.name ?? "show").replace(/[^\w-]+/g, "_").replace(/^_+|_+$/g, "")}_${st.tag}`;
  var sortTag = (a, b) => String(a.cable_tag).localeCompare(String(b.cable_tag), void 0, { numeric: true });
  function loomRows(f) {
    const rows = [["Loom", "Name", "Leg", "Cable", "From", "To", "Length ft", "Cable type", "Case"]];
    for (const L of loomList(f)) {
      const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] })).sort((a, b) => String(a.m.code ?? a.c?.cable_tag ?? "").localeCompare(String(b.m.code ?? b.c?.cable_tag ?? ""), void 0, { numeric: true }));
      if (!ms.length) rows.push([L.code, L.name ?? "", "", "", "", "", "", "", L.caseId ? caseLabel(f, L.caseId) : ""]);
      for (const { m, c } of ms) rows.push([L.code, L.name ?? "", m.code ?? "", c?.cable_tag ?? `${m.snap?.tag ?? "?"} (missing)`, c ? portLocation(f, c.source_port_id) : m.snap?.fromTxt ?? "", c ? portLocation(f, c.destination_port_id) : m.snap?.toTxt ?? "", c ? lengthFt(c) ?? "" : "", c?.cable_type_model ?? "", L.caseId ? caseLabel(f, L.caseId) : ""]);
    }
    return rows;
  }
  function packRows(f) {
    const inv = inventory(f);
    const rows = [["Case", "Size in (W\xD7D\xD7H)", "Truck", "Stack", "Level", "Looms", "Cables"]];
    for (const k of inv.cases) rows.push([k.label, k.size.filter(Boolean).join(" \xD7 "), k.place?.truckName ?? "not on a truck", k.place?.stack ?? "", k.place?.level ?? "", k.looms.map((l) => l.code).join(" "), k.cables.map((c) => c.tag).join(" ")]);
    if (inv.loose.length) rows.push(["(no case)", "", "", "", "", "", inv.loose.map((c) => c.tag).join(" ")]);
    return rows;
  }
  function lengthRows(f) {
    return [["Cable", "From", "To", "Route source", "Route ft", "Need ft", "Suggested stock ft", "Current ft", "Status"], ...lengthPlan(f).map((r) => [r.tag, r.from, r.to, SOURCE_NAME[r.m.source] ?? "end not placed", r.m.routeFt ?? "", r.req?.need ?? "", r.stock?.ft ?? "", r.current ?? "", r.status])];
  }
  function findingRows(f) {
    return [["Severity", "Finding", "Detail", "Fix"], ...validate(f).map((v) => [SEV_NAME[v.severity], v.title, v.detail, v.fix])];
  }
  function summaryRows(f) {
    const cables = vals(f.cables);
    const ext = cables.filter((c) => cableKind(f, c).kind === "external");
    const v = validate(f);
    return [["Item", "Count"], ["Racks", vals(f.racks).length], ["Equipment", vals(f.devices).length], ["Patch panels", vals(f.patchPanels).filter((p) => p.deviceId).length], ["Internal cables", cables.length - ext.length], ["External cables", ext.length], ["Looms", vals(f.looms).length], ["Cases", (f.truck?.cases ?? []).length], ["Engineering revisions issued", (f.engineering?.revisions ?? []).length], ...SEVERITIES.map((s) => [`Findings: ${SEV_NAME[s]}`, v.filter((x2) => x2.severity === s).length])];
  }
  function revisionRows(f) {
    return [["Rev", "Label", "Kind", "Issued", "By", "Note"], ...(f.engineering?.revisions ?? []).map((r) => [r.no, r.label, r.kind, new Date(r.issuedAt).toISOString().replace("T", " ").slice(0, 16), r.issuedBy ?? "", r.note ?? ""])];
  }
  function showSections(f) {
    const cables = vals(f.cables).sort(sortTag);
    const ext = cables.filter((c) => cableKind(f, c).kind === "external");
    const int = cables.filter((c) => cableKind(f, c).kind === "internal");
    const devs = vals(f.devices);
    const s = [
      { heading: "Summary", rows: summaryRows(f) },
      { heading: "Validation findings", rows: findingRows(f) },
      { heading: "External cable schedule", rows: cableRows(f, ext) },
      { heading: "Internal cable schedule (all racks)", rows: cableRows(f, int) },
      { heading: "Loom schedule", rows: loomRows(f) },
      { heading: "Cable lengths from venue routes", rows: lengthRows(f), note: "Need = route + slack + 5 ft service loop at each end. Proposals only until applied in Routing, looms & cases." },
      { heading: "Cases and truck", rows: packRows(f) },
      ...vals(f.patchPanels).filter((p) => p.deviceId).map((p) => ({ heading: `Patch panel ${p.code} termination schedule`, rows: panelRows(f, p) })),
      { heading: "Equipment inventory", rows: inventoryRows(f, devs) },
      { heading: "Network assignments", rows: networkRows(f, devs) },
      { heading: "Revision history", rows: revisionRows(f) }
    ];
    return s;
  }
  function showPdf(f, at = /* @__PURE__ */ new Date()) {
    const st = revStamp(f, at);
    return tablesPdf({ show: f.show?.name ?? "Show", title: "Show engineering package", revision: st.revision, date: st.date, draft: st.draft }, showSections(f));
  }
  function showHtml(f) {
    const pages = showSections(f).map((s) => ({ heading: s.heading, html: tableHtml2(s.rows, s.note) }));
    const racks = vals(f.racks).sort((a, b) => rackCode(a).localeCompare(rackCode(b), void 0, { numeric: true }));
    pages.splice(2, 0, ...racks.map((r) => ({ heading: `Rack ${rackCode(r)} elevations`, html: rackSvg(f, r, "front") + rackSvg(f, r, "rear") })));
    return htmlDoc(f, "Show engineering package", pages);
  }
  var tableHtml2 = (rows, note) => `${note ? `<p>${xmlEsc(note)}</p>` : ""}<table><thead><tr>${rows[0].map((h2) => `<th>${xmlEsc(h2)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((v) => `<td>${xmlEsc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  function showWorkbook(f) {
    const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === "external");
    const int = vals(f.cables).filter((c) => cableKind(f, c).kind === "internal");
    return xlsx([
      { name: "Summary", rows: summaryRows(f) },
      { name: "External", rows: cableRows(f, ext) },
      { name: "Internal", rows: cableRows(f, int) },
      { name: "Looms", rows: loomRows(f) },
      { name: "Lengths", rows: lengthRows(f) },
      { name: "Cases", rows: packRows(f) },
      { name: "Inventory", rows: inventoryRows(f, vals(f.devices)) },
      { name: "Network", rows: networkRows(f, vals(f.devices)) },
      { name: "Labels", rows: labelRows(f, vals(f.cables).sort(sortTag)) },
      { name: "Findings", rows: findingRows(f) },
      { name: "Revisions", rows: revisionRows(f) }
    ]);
  }
  function showJson(f, at = /* @__PURE__ */ new Date()) {
    const st = revStamp(f, at);
    const used = new Set(vals(f.devices).map((d) => d.profileId));
    return JSON.stringify({
      format: "genlock-engineering",
      formatVersion: 1,
      exportedAt: at.toISOString(),
      revision: st.revision,
      show: { id: f.show?.id, name: f.show?.name },
      gearProfiles: Object.fromEntries(Object.entries(f.gearProfiles ?? {}).filter(([id]) => used.has(id))),
      devices: f.devices,
      ports: f.ports,
      cables: f.cables,
      racks: f.racks,
      patchPanels: f.patchPanels,
      routes: f.routes,
      looms: f.looms,
      truck: { cases: f.truck?.cases ?? [], layout: f.truck?.layout ?? [], fleet: f.truck?.fleet ?? [] },
      engineering: { ...f.engineering ?? {}, log: void 0 }
    }, null, 2);
  }
  function issuedScheduleRows(f, no) {
    const rev = (f.engineering?.revisions ?? []).find((r) => r.no === no);
    if (!rev) return null;
    const S = rev.snapshot;
    const pn = (pid) => {
      const p = S.ports?.[pid];
      if (!p) return "(port not in revision)";
      const d = S.devices?.[p.deviceId];
      const r = d?.rack ? S.racks?.[d.rack.split("|")[0]] : null;
      return [r?.code, d?.label ?? "?", p.label].filter(Boolean).join(" / ");
    };
    const loomCode = (id) => id ? Object.entries(S.looms ?? {}).find(([lid]) => lid === id)?.[1]?.code ?? "" : "";
    const rows = Object.values(S.cables ?? {}).sort((a, b) => String(a.tag).localeCompare(String(b.tag), void 0, { numeric: true })).map((c) => [c.tag, pn(c.src), pn(c.dst), c.sig, c.type, c.spec, c.ft ?? "", loomCode(c.loom), c.kase ? (f.truck?.cases ?? []).find((k) => k.id === c.kase)?.code ?? c.kase.slice(0, 8) : ""]);
    return { rev, rows: [["Cable ID", "From", "To", "Signal name", "Signal type", "Cable type", "Length ft", "Loom", "Case"], ...rows] };
  }
  function issuedSchedulePdf(f, no) {
    const r = issuedScheduleRows(f, no);
    if (!r) return null;
    return tablesPdf({ show: f.show?.name ?? "Show", title: `Cable schedule as issued in Rev ${r.rev.no}`, revision: `Rev ${r.rev.no}${r.rev.label && r.rev.label !== `Rev ${r.rev.no}` ? ` (${r.rev.label})` : ""} \xB7 frozen`, date: new Date(r.rev.issuedAt).toISOString().slice(0, 10), draft: false }, [{ heading: `Cable schedule (${r.rows.length - 1} cables)`, rows: r.rows, note: `Generated from the frozen snapshot of Rev ${r.rev.no}, issued ${new Date(r.rev.issuedAt).toISOString().slice(0, 16).replace("T", " ")}${r.rev.issuedBy ? ` by ${r.rev.issuedBy}` : ""}. Later edits are not included.` }]);
  }
  function showZip(f, { base = "", at = /* @__PURE__ */ new Date() } = {}) {
    const st = revStamp(f, at);
    const b = fileBase(f, st);
    const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === "external");
    const labels = buildLabels(f, { kinds: ["cable", "loom", "leg", "case", "rack"], qr: base ? "link" : "code", base });
    const files = [
      { name: `${b}_package.pdf`, data: showPdf(f, at) },
      { name: `${b}_package.html`, data: showHtml(f) },
      { name: `${b}.xlsx`, data: showWorkbook(f) },
      { name: `${b}_external.csv`, data: csv2(cableRows(f, ext)) },
      { name: `${b}_looms.csv`, data: csv2(loomRows(f)) },
      { name: `${b}_pack-list.csv`, data: csv2(packRows(f)) },
      { name: `${b}_lengths.csv`, data: csv2(lengthRows(f)) },
      { name: `${b}_labels.pdf`, data: labelsPdf(f, labels, "sheet30") },
      { name: `${b}_labels.csv`, data: csv2(labelsCsv(labels)) },
      { name: `${b}_data.json`, data: showJson(f, at) },
      ...vals(f.racks).flatMap((r) => [{ name: `racks/${rackCode(r)}_front.svg`, data: rackSvg(f, r, "front") }, { name: `racks/${rackCode(r)}_rear.svg`, data: rackSvg(f, r, "rear") }]),
      ...vals(f.patchPanels).filter((p) => p.deviceId).map((p) => ({ name: `panels/${p.code}_front.svg`, data: panelSvg(f, p, "front") }))
    ];
    return { name: `${b}.zip`, data: zip(files, at), files: files.map((z) => z.name) };
  }

  // src/production/eng/crew.js
  var crew_exports = {};
  __export(crew_exports, {
    STEP_VERB: () => STEP_VERB,
    advance: () => advance,
    assign: () => assign,
    changedSince: () => changedSince,
    crewRevision: () => crewRevision,
    filterOptions: () => filterOptions,
    nextState: () => nextState,
    progress: () => progress,
    report: () => report2,
    tasks: () => tasks,
    testResult: () => testResult
  });
  var STEP_VERB = { ASSIGNED: "Assign", PACKED: "Packed", PULLED: "Pulled", PATCHED: "Patched", TESTED: "Tested", VERIFIED: "Verify", STRUCK: "Struck", RETURNED: "Returned" };
  function crewRevision(f) {
    const revs = f.engineering?.revisions ?? [];
    return [...revs].reverse().find((r) => r.kind === "crew") ?? revs.at(-1) ?? null;
  }
  function changedSince(f, rev) {
    if (!rev) return /* @__PURE__ */ new Set();
    const d = compare(f, rev.no);
    return new Set([...d?.cables?.added ?? [], ...d?.cables?.changed ?? []].map((x2) => x2.id));
  }
  function nextState(c) {
    const i = WORKFLOW.indexOf(workflowState(c));
    return i < 0 || i >= WORKFLOW.length - 1 ? null : WORKFLOW[i + 1];
  }
  var zoneOf = (f, pid) => {
    const d = deviceOfPort(f, pid);
    const r = d?.rack?.rackId ? f.racks?.[d.rack.rackId] : null;
    return r?.zone ?? d?.zone ?? "";
  };
  function tasks(f, flt = {}) {
    const rev = crewRevision(f);
    const changed = changedSince(f, rev);
    const out = [];
    for (const c of vals(f.cables)) {
      const d = describe(f, c);
      const k = cableKind(f, c);
      const racks = [deviceOfPort(f, c.source_port_id)?.rack?.rackId, deviceOfPort(f, c.destination_port_id)?.rack?.rackId].filter(Boolean);
      const L = c.loomId ? f.looms?.[c.loomId] : null;
      const pl = c.case_id ? placementOf(f, c.case_id) : null;
      const caseText = c.case_id ? `${caseLabel(f, c.case_id)}${pl ? ` \xB7 ${pl.truckName} stack ${pl.stack}` : ""}` : k.kind === "internal" ? `travels in rack ${rackCode(f.racks[k.rackId])}` : "no case";
      const t = {
        id: c.id,
        tag: c.cable_tag,
        kind: k.kind,
        type: c.cable_type_model || "(type not recorded)",
        ft: lengthFt(c),
        signal: d.signal,
        signalName: d.signalName,
        from: { loc: portLocation(f, c.source_port_id), conn: d.connA, zone: zoneOf(f, c.source_port_id) },
        to: { loc: portLocation(f, c.destination_port_id), conn: d.connB, zone: zoneOf(f, c.destination_port_id) },
        route: [c.route_src ? SOURCE_NAME[c.route_src] : "", L ? `loom ${L.code}` : ""].filter(Boolean).join(" \xB7 ") || "no route recorded",
        caseId: c.case_id ?? null,
        caseText,
        loomId: L?.id ?? null,
        loom: L?.code ?? null,
        racks,
        crew: c.crew ?? "",
        notes: c.notes ?? "",
        state: workflowState(c),
        fault: isFault(c),
        verification: c.verification?.status ?? "unverified",
        next: nextState(c),
        changed: changed.has(c.id),
        last: (c.workflow?.history ?? []).at(-1) ?? null
      };
      if (flt.crew && t.crew !== flt.crew) continue;
      if (flt.unassigned && t.crew) continue;
      if (flt.location && t.from.zone !== flt.location && t.to.zone !== flt.location) continue;
      if (flt.rack && !racks.includes(flt.rack)) continue;
      if (flt.signal && t.signal !== flt.signal) continue;
      if (flt.loom && t.loomId !== flt.loom) continue;
      if (flt.case && t.caseId !== flt.case) continue;
      if (flt.status && (flt.status === "FAULT" ? !t.fault : t.state !== flt.status)) continue;
      if (flt.kind && t.kind !== flt.kind) continue;
      if (flt.q && !`${t.tag} ${t.signalName} ${t.from.loc} ${t.to.loc}`.toLowerCase().includes(String(flt.q).toLowerCase())) continue;
      out.push(t);
    }
    return out.sort((a, b) => String(a.tag).localeCompare(String(b.tag), void 0, { numeric: true }));
  }
  function filterOptions(f) {
    const cs = vals(f.cables);
    const zones = /* @__PURE__ */ new Set();
    for (const c of cs) for (const p of [c.source_port_id, c.destination_port_id]) {
      const z = zoneOf(f, p);
      if (z) zones.add(z);
    }
    return {
      crew: [...new Set(cs.map((c) => c.crew).filter(Boolean))].sort(),
      locations: [...zones].sort(),
      racks: vals(f.racks).map((r) => [r.id, rackCode(r)]),
      signals: [...new Set(cs.map((c) => describe(f, c).signal))].map((s) => [s, SIGNAL_BY_ID[s]?.name ?? s]),
      looms: vals(f.looms).map((L) => [L.id, L.code]),
      cases: (f.truck?.cases ?? []).filter((k) => cs.some((c) => c.case_id === k.id)).map((k) => [k.id, caseLabel(f, k.id)])
    };
  }
  var needName = (by) => !String(by ?? "").trim() ? { error: "Enter your name first, so the record says who did it." } : null;
  function advance(f, id, { by = "", note = "" } = {}) {
    const e = needName(by);
    if (e) return e;
    const c = f.cables?.[id];
    if (!c) return { error: "That cable is no longer in the show." };
    const n = nextState(c);
    if (!n) return { error: `${c.cable_tag} is already ${workflowState(c)}.` };
    if (n === "VERIFIED") return { error: "Record the test result (pass or fail) to verify." };
    return { ...setWorkflow(f, id, n, { by, note }), state: n };
  }
  function testResult(f, id, pass, { by = "", note = "" } = {}) {
    const e = needName(by);
    if (e) return e;
    const c = f.cables?.[id];
    if (!c) return { error: "That cable is no longer in the show." };
    const st = WORKFLOW.indexOf(workflowState(c));
    if (st < WORKFLOW.indexOf("PATCHED")) return { error: `Patch ${c.cable_tag} before testing it.` };
    if (pass && workflowState(c) === "PATCHED") setWorkflow(f, id, "TESTED", { by, note: "test passed" });
    const r = verify(f, { kind: "cable", id }, pass ? "pass" : "fail", { by, note });
    if (!pass) reportField(f, { cableId: id, type: "Failed test", note, by });
    return r;
  }
  function assign(f, ids, crew, { by = "" } = {}) {
    const name = String(crew ?? "").trim();
    let n = 0;
    for (const id of ids) {
      const c = f.cables?.[id];
      if (!c) continue;
      if (name) c.crew = name;
      else delete c.crew;
      if (name && workflowState(c) === "PLANNED") setWorkflow(f, id, "ASSIGNED", { by: by || name, note: `assigned to ${name}` });
      n++;
    }
    if (n) log2(f, "crew", `${n} cable(s) ${name ? `assigned to ${name}` : "unassigned"}${by ? ` by ${by}` : ""}`);
    return { n };
  }
  function report2(f, id, type, { by = "", note = "" } = {}) {
    const e = needName(by);
    if (e) return e;
    return reportField(f, { cableId: id, type, note, by });
  }
  function progress(f) {
    const cs = vals(f.cables);
    const by = Object.fromEntries(WORKFLOW.map((s) => [s, 0]));
    for (const c of cs) by[workflowState(c)]++;
    return { total: cs.length, by, faults: cs.filter(isFault).length };
  }

  // src/production/version.js
  var version_exports = {};
  __export(version_exports, {
    BUNDLE: () => BUNDLE,
    CHANGELOG: () => CHANGELOG,
    LABEL: () => LABEL,
    LAYER: () => LAYER
  });
  var BUNDLE = "v385";
  var LAYER = "2.0.0";
  var LABEL = `GENLOCK ${BUNDLE} \xB7 production/engineering ${LAYER}`;
  var CHANGELOG = [
    { v: "2.0.0", date: "2026-12-15", notes: ["One build with every line of work from 14\u201315 December: the live claude.ai build (RentalWorks quote linking, readiness fixes), pre-rig truss, the GENLOCK menu folds, and today's Home, Venue, Racks and Screens changes", "Venue: In the room in the top right corner; select several pieces with Ctrl/\u2318- or Shift-click, move them together, group and ungroup from the right-click menu", "Racks 3D: cables run to a strain-relief bar 2 RU from the top, rack-to-rack cables stay at that height, others drop to the floor; hidden stretches are dashed"] },
    { v: "2.0.0-rc.5", date: "2026-12-15", notes: ["Venue 3D: racks built from the Rack builder unit by unit; XD boxes, cameras on tripods, FOH riser with tables, consoles and monitors, video world with tables, monitors and a multiviewer, stage deck with seams, skirt and stairs", "LED screens everywhere in 3D show lit content under a pixel grid with cabinet seams instead of a flat checkerboard", "Fix: the 3D render now sits under the venue pieces again (the Camera button icon had taken its place)"] },
    { v: "2.0.0-rc.4", date: "2026-12-15", notes: ["Pre-rig F-type truss drawn and packed (8 and 10 ft sections), merged with the live build", "Home: explanations behind ? buttons, Needs a look and Next actions fold to one line of counts, readiness notes on hover", "Venue 3D: scene controls in one row, Camera popover with drag/scroll sensitivity, fine steps (Shift-click, or hold Alt while dragging), exact orbit and tilt, Lock camera and Reset view", "Racks open on the Rack builder 3D view of every rack, with the cables that leave each rack drawn to their looms or destinations", "Screens \u203A Cabling: Pixel & Patch power and data report (phase balance, service sizing, Socapex loading, port capacity by frame rate and bit depth, fibre strand plan, jumpers and spares)"] },
    { v: "2.0.0-rc.3", date: "2026-12-15", notes: ["Readiness reads the same everywhere: crew release lists open warnings and untested cables instead of saying nothing blocks, the Cables section shows physical prep as Pending until cables have test records, and section counts keep cable tests apart from checks", "Installing the built-in Goosemas show no longer publishes its binder by itself", "LED processors get their SDI, HDMI and reference inputs as ports, and the path trace runs through the processor: a wall with nothing feeding its processor is a blocking gap, a missing reference is a warning", "New Home checks: show times not set, signal package not published", "RentalWorks: quote sections map to production systems, quote lines become equipment records with I-Codes, gear already in the show takes the I-Code of its line; link, re-link and remove from the RentalWorks page", "Screen-mounted gear (XDs, homeruns) is listed on its own screen instead of Shared screen equipment"] },
    { v: "2.0.0-rc.2", date: "2026-12-14", notes: ["Trello shortcuts for the GENLOCK Show Build board: a Trello group in the GENLOCK menu, a Trello button in each section bar and on every GENLOCK check", "Follow-up and configuration-recipe drafts (screen, rack, camera/PPU package, loom) with show, revision, discipline, status, record id and GENLOCK link; edited, then copied and pasted into Trello. No Trello connection: GENLOCK never creates cards and stores no Trello credential", "Workflow card links can be saved per device; card links a person records after creating a card warn before a duplicate", "GENLOCK menu headings Production, Engineering, Show operations and Trello fold and unfold"] },
    { v: "2.0.0-rc.1", date: "2026-12-14", notes: ["Spec section 20 acceptance: all 20 steps pass on a new show in a real browser, plus rename/length propagation, delete impact, undo/redo, reload, backup/restore and existing-show checks (npm run e2e:accept)", "Demo show completed: two looms in cable caddies, cable and equipment cases from the Truck pack import, racks placed in the venue and the truck packed by the Truck pack"] },
    { v: "2.0.0-alpha.7", date: "2026-12-14", notes: ["Crew patch page for phones: one card per cable with ends, connectors, route, case, crew and verification; large buttons; filters by status, crew, location, rack, signal, loom and case", "Crew move cables PLANNED \u2192 ASSIGNED \u2192 PACKED \u2192 PULLED \u2192 PATCHED, test pass verifies, test fail marks FAULT and files a report; every step records who and when", "Field issues (missing, wrong length, damaged, wrong connector, wrong patch, failed test, moved equipment, replacement) go to the PM workspace for review; issued revisions never change; cards changed since the crew revision are marked"] },
    { v: "2.0.0-alpha.6", date: "2026-12-14", notes: ["Exports & labels page: show engineering package as a real PDF (and HTML), 11-sheet workbook, CSV schedules, engineering data JSON, one ZIP with everything", "Every file and page stamped Rev N, or DRAFT with the number of unissued changes; issued revisions export their cable schedule from the frozen snapshot", "Labels for cable ends, loom ends and legs, cases and racks on Letter sheets of 30 or 2\xD71 / 4\xD72 rolls, with an optional QR code", "Scanning a label QR opens the record in GENLOCK; a code can also be typed in"] },
    { v: "2.0.0-alpha.5", date: "2026-12-14", notes: ["Routing, looms & cases page: cable lengths from where each end sits in the venue and the route drawn between them (slack, 5 ft loops, stock lengths); proposals only, Apply writes ticked rows, never shortens, locked lengths kept", "Loom builder on the app's own looms: new loom from cables, member codes given once, case per loom, opens on the loom worksheet", "Wall-mounted XD rule: all etherCON data cables of one XD are one loom and one case; split looms are flagged and fixable", "Cable cases in the Truck pack case list (size typed in or the caddy size), cables and looms into cases, truck/stack/level shown, pack list CSV"] },
    { v: "2.0.0-alpha.4", date: "2026-12-14", notes: ["Signal flow canvas: equipment left to right by signal, runs pass through patch panels, parallel runs bundled, power hidden unless asked, filters by signal and rack, drag to arrange (saved per show), click or Enter on a line to trace it, SVG export", "Open runs (a panel position with nothing behind it) are drawn dotted to the panel", 'Export file names no longer fall back to "download" when the show name has characters like \xB7'] },
    { v: "2.0.0-alpha.3", date: "2026-12-14", notes: ["Rack Power tab: feeds A/B per device from a PDU/UPS outlet or venue circuit, outlet clashes refused, PDU rating/voltage/outlets, load in W/A/% (minimum when draws are unknown)", "Rack Network tab: what each port lands on, IP/VLAN checks, whole-show IP plan CSV", "Validation: power feed, dual-supply, outlet, overload and IP/VLAN rules", "Save as template and failed verification use inline forms instead of browser pop-ups", "Wiring labels avoid port chips and each other"] },
    { v: "2.0.0-alpha.2", date: "2026-12-14", notes: ["+ Add to show: equipment library (202 definitions), place in venue, saved packages, copy from another show, CSV/JSON import with preview", "Unknown equipment is imported as an unverified placeholder with no invented ports, weight or power", "Not-rack-mounted gear is refused in a rack", "Header pills no longer overlap the navigation; hidden on phone widths"] },
    { v: "2.0.0-alpha.1", date: "2026-12-14", notes: ["Load-time repair for saved shows (fixes the startup crash on unknown truck sizes and missing collections)", "Crew View route no longer lands on NOT FOUND", "PM view opens a PM workspace instead of the Roles guide", "Readiness split into planning, engineering, racks, wiring, cabling, shop, packing, crew, venue and verification", "Engineering layer: naming rules, port definitions, connection records, signal trace, validation, issued revisions", "Rack workspace (12 tabs), internal wiring editor, patch panel designer, show cabling with assisted patching, trace page", "Header shows plan checklist % and engineering validation counts separately", "Separate demo show (never changes the open show)"] },
    { v: "1.0.0", date: "2026-12-14", notes: ["Modular, scope-driven production layer (departments, systems, equipment register, templates)"] },
    { v: "v381", date: "2026-12-14", notes: ["GENLOCK bundle from the claude.ai artifact: adds the downloads bridge and the power distro / Socapex circuit work on top of v372"] },
    { v: "v372", date: "2026-12-13", notes: ["GENLOCK bundle baseline (exports save through the claude.ai downloads capability)"] }
  ];

  // src/production/truss.js
  var truss_exports = {};
  __export(truss_exports, {
    CART_NOTE: () => CART_NOTE,
    FTYPE: () => FTYPE,
    TRUCK_NOTE: () => TRUCK_NOTE,
    cart3D: () => cart3D,
    cartSpec: () => cartSpec,
    isPreRig: () => isPreRig,
    migrateFile: () => migrateFile,
    needsMigration: () => needsMigration2,
    quoteCart: () => quoteCart,
    sectionFeet: () => sectionFeet,
    sectionSize: () => sectionSize,
    venue3D: () => venue3D
  });
  var FTYPE = {
    name: "F-type pre-rig truss (track) \xB7 7\u203210\u2033",
    source: "https://christielites.com/equipment/f-type-track-blk-7-10-truss/",
    sectionWidthIn: 24,
    // end view 2'-0"
    sectionHeightIn: 14,
    // end view 1'-2"
    sectionLengthIn: 94,
    // 7'-10" panel points (load table 22.915.02)
    overallLengthIn: 96,
    // "length 8 ft overall"
    travelHeightIn: 45,
    // on its cart
    travelLb: 212,
    // truss + cart
    trussLb: 130,
    // truss with 4 carriages and pins
    carriagesPerSection: 4,
    carriageRatingLb: 175,
    sectionRatingLb: 720,
    // Christie lists the truss at 24" wide. The cart footprint is set to 30" so the planner puts
    // exactly three across a trailer (100" inside) and not four, as the crew packs them.
    cartWidthIn: 30,
    maxStack: 2,
    acrossTrailer: 3,
    // the two section lengths GENLOCK knows. 8′ is the Goosemas section (Fuse order 374230; same
    // length as the Christie F-type and the HOF MLT THREE 8′ kit Dave linked). 10′ is the HOF MLT
    // THREE 10′ length (120″); its cart weight is scaled from the 8′ travel weight, so it is an estimate.
    sections: {
      8: { cartIn: 96, panelIn: 94, lb: 212, est: false },
      10: { cartIn: 120, panelIn: 118, lb: 265, est: true }
    }
  };
  function sectionFeet(text) {
    const t = String(text ?? "");
    if (/(^|[^\d.])10\s*(?:′|'|’|ft\b|foot|feet|-foot)/i.test(t)) return 10;
    if (/(^|[^\d.])8\s*(?:′|'|’|ft\b|foot|feet|-foot)/i.test(t)) return 8;
    return null;
  }
  function sectionSize(text) {
    const m = String(text ?? "").match(/(\d{2})\s*(?:″|"|in)?\s*[x×]\s*(\d{2})\s*(?:″|"|in)?/i);
    const w = m ? +m[1] : FTYPE.sectionWidthIn;
    const h2 = m ? +m[2] : FTYPE.sectionHeightIn;
    return w >= 12 && w <= 36 && h2 >= 8 && h2 <= 36 ? { w, h: h2 } : { w: FTYPE.sectionWidthIn, h: FTYPE.sectionHeightIn };
  }
  function cartSpec(ft = 8) {
    const S = FTYPE.sections[ft] ?? FTYPE.sections[8];
    return {
      kind: "truss",
      d: S.cartIn,
      w: FTYPE.cartWidthIn,
      h: FTYPE.travelHeightIn,
      lb: S.lb,
      label: "PRE-RIG TRUSS",
      maxStack: FTYPE.maxStack,
      ...S.est ? { est: true } : {}
    };
  }
  function quoteCart(row) {
    const t = `${row?.description ?? ""}`;
    if (!/pre-?\s?rig|f-?\s?type/i.test(t) || !/truss/i.test(t)) return void 0;
    if (/\b(pins?|gates?|grapples?|adapters?|bars?|carts?|dolly|dollies|bolts?|clamps?|braces?)\b/i.test(t)) return void 0;
    const ft = sectionFeet(t);
    if (!ft) return void 0;
    const c = cartSpec(ft);
    return {
      ...c,
      dept: "trs",
      name: `Pre-rig truss cart \xB7 ${ft}\u2032 \xB7 ${t}`.slice(0, 80),
      note: `One ${ft}\u2032 pre-rig section on its cart: ${c.d}\u2033 \xD7 ${c.w}\u2033, ${c.h}\u2033 travel height, stacks 2 high, 3 across.${c.est ? " Weight estimated from the 8\u2032 travel weight." : ""}`
    };
  }
  var RX = /pre-?\s?rig|f-?\s?type/i;
  function isPreRig(o) {
    if (!o || typeof o !== "object") return false;
    const t = `${o.name ?? ""} ${o.label ?? ""}`;
    return RX.test(t) && (o.kind === "truss" || /truss/i.test(o.name ?? ""));
  }
  function mats(K) {
    return K.__ft ?? (K.__ft = {
      truss: K.M({ color: 3422012, roughness: 0.5, metalness: 0.65 }),
      plate: K.M({ color: 1710878, roughness: 0.55, metalness: 0.5 }),
      track: K.M({ color: 5593439, roughness: 0.4, metalness: 0.8 }),
      cart: K.M({ color: 10134450, roughness: 0.45, metalness: 0.7 }),
      deck: K.M({ color: 13225686, roughness: 0.6, metalness: 0.4 })
    });
  }
  function kitParts(K) {
    const T2 = K.T;
    const P2 = K.Parts();
    const beams = /* @__PURE__ */ new Map();
    const up = new T2.Vector3(1, 0, 0);
    return {
      box: P2.box,
      cyl: P2.cyl,
      /** a square tube of side s from a to b (any direction) */
      beam(a, b, s, m) {
        const A3 = new T2.Vector3(...a);
        const B = new T2.Vector3(...b);
        const dir = B.clone().sub(A3);
        const len = dir.length();
        if (len < 1e-6) return;
        const g = new T2.BoxGeometry(len, s, s);
        const q2 = new T2.Quaternion().setFromUnitVectors(up, dir.normalize());
        g.applyMatrix4(new T2.Matrix4().makeRotationFromQuaternion(q2));
        g.translate((A3.x + B.x) / 2, (A3.y + B.y) / 2, (A3.z + B.z) / 2);
        beams.has(m) || beams.set(m, []);
        beams.get(m).push(g);
      },
      group() {
        const G2 = P2.group();
        for (const [m, gs] of beams) {
          const o = new T2.Mesh(K.merge(gs), m);
          o.castShadow = o.receiveShadow = true;
          G2.add(o);
        }
        return G2;
      }
    };
  }
  function addTruss(K, P2, L, W, H, zb, body, panelIn = FTYPE.sectionLengthIn) {
    const m = body ? { ...mats(K), truss: body } : mats(K);
    const c = 2;
    const yS = W / 2 - c / 2;
    const zB = zb + c / 2;
    const zT = zb + H - c / 2;
    for (const sy of [-1, 1]) for (const z of [zB, zT]) P2.box(L, c, c, m.truss, 0, sy * yS, z);
    const nSec = Math.max(1, Math.round(L / panelIn));
    const secL = L / nSec;
    const bays = 4;
    const bayL = secL / bays;
    for (let s = 0; s < nSec; s++) {
      const x0 = -L / 2 + s * secL;
      for (let b = 0; b <= bays; b++) {
        const x2 = Math.min(L / 2 - 0.6, Math.max(-L / 2 + 0.6, x0 + b * bayL));
        const end = b === 0 || b === bays;
        for (const sy of [-1, 1]) P2.box(end ? 2 : 1.2, end ? 2 : 1, H - c * 2, end ? m.plate : m.truss, x2, sy * yS, zb + H / 2);
        P2.cyl(1, W - c, m.truss, x2, 0, zT, "y");
        P2.box(1.2, W - c, 1, m.truss, x2, 0, zB);
        if (end) {
          const sx = b === 0 ? -1 : 1;
          for (const sy of [-1, 1]) P2.box(0.6, 4, H - 1, m.plate, x2, sy * (W / 2 - 2), zb + H / 2);
          for (const sy of [-1, 1]) for (const z of [zB, zT]) P2.box(2.2, 1.6, 2.6, m.plate, x2 + sx * 1.1, sy * yS, z);
        }
        if (b < bays) {
          const xa = x0 + b * bayL + 1;
          const xb = x0 + (b + 1) * bayL - 1;
          const rise = b % 2 === 0;
          for (const sy of [-1, 1]) P2.beam([xa, sy * yS, rise ? zB + 1 : zT - 1], [xb, sy * yS, rise ? zT - 1 : zB + 1], 1, m.truss);
        }
      }
      P2.box(secL - 2, 3, 1.6, m.track, x0 + secL / 2, 0, zb + 0.4);
      for (let k = 0; k < FTYPE.carriagesPerSection; k++) {
        const x2 = x0 + (k + 0.5) * (secL / FTYPE.carriagesPerSection);
        P2.box(4, 4.2, 1.8, m.plate, x2, 0, zb - 1);
        P2.cyl(0.7, 2.4, m.track, x2, 0, zb - 2.6, "z");
      }
    }
  }
  function caster(K, P2, x2, y, ch) {
    const mt = K.mats;
    P2.box(4.2, 4.2, 0.4, mt.zinc, x2, y, ch - 0.2);
    P2.box(2.6, 0.5, 2.8, mt.zinc, x2, y - 1.2, ch - 1.8);
    P2.box(2.6, 0.5, 2.8, mt.zinc, x2, y + 1.2, ch - 1.8);
    P2.cyl(2, 1.6, mt.wheel, x2, y, ch - 3.6, "y");
  }
  var protos = /* @__PURE__ */ new Map();
  function buildCart(K, L, W, H, col, sz = { w: FTYPE.sectionWidthIn, h: FTYPE.sectionHeightIn }) {
    const m = mats(K);
    const P2 = kitParts(K);
    const ch = 5.6;
    const tH = Math.min(sz.h, H * 0.4);
    const tW = Math.min(sz.w, W - 2);
    const zc = H - tH;
    const cw = W - 1;
    const r = 1.6;
    for (const sy of [-1, 1]) P2.box(L - 2, r, r * 1.4, m.cart, 0, sy * (cw / 2 - r / 2), ch + r * 0.7);
    for (const x2 of [-(L / 2 - 1.8), -L / 6, L / 6, L / 2 - 1.8]) P2.box(r, cw, r, m.cart, x2, 0, ch + r / 2);
    P2.box(L - 5, cw - 4, 0.3, m.deck, 0, 0, ch + 0.4);
    const posts = [-(L / 2 - 2), -L / 6, L / 6, L / 2 - 2];
    for (const x2 of posts) {
      for (const sy of [-1, 1]) P2.box(1.4, 1.4, zc - ch - r, m.cart, x2, sy * (cw / 2 - 0.7), (zc + ch + r) / 2);
      P2.box(1.6, cw, 1.4, m.cart, x2, 0, zc - 0.7);
    }
    for (const sy of [-1, 1]) P2.box(L - 3, 1.1, 1.1, m.cart, 0, sy * (cw / 2 - 0.7), ch + (zc - ch) * 0.55);
    for (const x2 of [-(L / 2 - 4), 0, L / 2 - 4]) for (const sy of [-1, 1]) caster(K, P2, x2, sy * (cw / 2 - 3.5), ch);
    addTruss(K, P2, L - 2, tW, tH, zc, null, L - 2);
    if (col) P2.box(9, 0.12, 1.4, K.tape(col), -L / 2 + 8, cw / 2 + 0.05, ch + r * 0.7);
    const G2 = P2.group();
    return G2;
  }
  function cart3D(K, w, h2, d, col, name) {
    const across = d > w;
    const L = Math.max(w, d);
    const W = Math.min(w, d);
    const sz = sectionSize(name);
    const key2 = `ft|${L}|${W}|${h2}|${col ?? ""}|${sz.w}x${sz.h}`;
    if (!protos.has(key2)) protos.set(key2, buildCart(K, L, W, h2, col, sz));
    const body = protos.get(key2).clone();
    if (across) body.rotation.z = Math.PI / 2;
    const mid = new K.T.Group();
    mid.rotation.x = -Math.PI / 2;
    mid.add(body);
    const out = new K.T.Group();
    out.add(mid);
    return out;
  }
  function venue3D(K, p) {
    const ft = mats(K);
    ft.venue ?? (ft.venue = K.M({ color: 9278364, roughness: 0.45, metalness: 0.6 }));
    const L = Math.max(1, (p.w ?? 8) * 12);
    const W = Math.max(6, (p.d ?? 2) * 12);
    const H = Math.max(6, (p.h ?? 1.17) * 12);
    const panel = (FTYPE.sections[sectionFeet(p.name)] ?? FTYPE.sections[8]).panelIn;
    const key2 = `fv|${L}|${W}|${H}|${panel}`;
    if (!protos.has(key2)) {
      const P2 = kitParts(K);
      addTruss(K, P2, L, W, H, 0, ft.venue, panel);
      protos.set(key2, P2.group());
    }
    const G2 = protos.get(key2).clone();
    G2.scale.setScalar(1 / 12);
    G2.position.z = p.z ?? 0;
    return G2;
  }
  var TRUCK_NOTE = "Pre-rig truss carts are drawn as F-type 24\u2033 \xD7 14\u2033 truss on its rolling cart (Christie Lites F-type spec): 8\u2032 long, 45\u2033 travel height, 212 lb, two high and three across a trailer.";
  var OLD = { d: 100, w: 30, h: 40, lb: 700 };
  var NOTE_OLD = "Weight estimated; size from the order.";
  var CART_NOTE = "Size and weight from the F-type pre-rig spec (Christie Lites): 8\u2032 cart, 45\u2033 travel height, 212 lb, stacks 2 high, 3 across.";
  function needsMigration2(file) {
    const cs = file?.truck?.cases;
    const ps = file?.venue?.pieces;
    return Array.isArray(cs) && cs.some((c) => isPreRig(c) && c.d === OLD.d && c.w === OLD.w && c.h === OLD.h && c.lb === OLD.lb) || Array.isArray(ps) && ps.some((p) => p?.kind === "truss" && isPreRig(p) && p.d === 1.2 && p.h === 2);
  }
  function migrateFile(file) {
    if (!needsMigration2(file)) return file;
    const out = { ...file };
    if (Array.isArray(file.truck?.cases)) {
      out.truck = {
        ...file.truck,
        cases: file.truck.cases.map((c) => {
          if (!(isPreRig(c) && c.d === OLD.d && c.w === OLD.w && c.h === OLD.h && c.lb === OLD.lb)) return c;
          const n = { ...c, d: FTYPE.overallLengthIn, w: FTYPE.cartWidthIn, h: FTYPE.travelHeightIn, lb: FTYPE.travelLb, maxStack: FTYPE.maxStack };
          delete n.est;
          const rest = String(c.note ?? "").replace(NOTE_OLD, "").trim();
          n.note = `${rest ? `${rest} ` : ""}${CART_NOTE}`;
          return n;
        })
      };
    }
    if (Array.isArray(file.venue?.pieces)) {
      out.venue = {
        ...file.venue,
        pieces: file.venue.pieces.map(
          (p) => p?.kind === "truss" && isPreRig(p) && p.d === 1.2 && p.h === 2 ? { ...p, d: FTYPE.sectionWidthIn / 12, h: Math.round(FTYPE.sectionHeightIn / 12 * 100) / 100 } : p
        )
      };
    }
    return out;
  }

  // src/production/index.js
  CALCS.cameras = cameraCalc;
  CALCS.switching = switchingCalc;
  CALCS.servers = serverCalc;
  CALCS.rigging = riggingCalc;
  var VERSION = LAYER;
  function api() {
    return globalThis.__glApi ?? null;
  }
  var qdCache = /* @__PURE__ */ new WeakMap();
  var hooks = {
    /** TS(): a new blank show starts with an empty production scope. */
    ts(file) {
      return { ...file, production: emptyProduction("blank") };
    },
    /** ES(): a copied show gets independent production identifiers. */
    es(file) {
      if (!file.production) return file;
      return { ...file, production: reidentify(file.production) };
    },
    /** iv(): every loaded/imported/opened file is migrated once (idempotent, additive). */
    /** Before GENLOCK's own normaliser: structural repair so a damaged or newer file cannot crash startup. */
    repair(file) {
      if (!file || typeof file !== "object") return file;
      try {
        return repair_exports.repair(file);
      } catch (e) {
        console.error("GENLOCK repair failed; show left unchanged", e);
        return file;
      }
    },
    iv(file) {
      if (!file || typeof file !== "object") return file;
      try {
        if (migrate_exports2.needsEngMigration(file)) file = migrate_exports2.migrateEng(file);
      } catch (e) {
        console.error("GENLOCK engineering migration failed; show left unchanged", e);
      }
      if (!needsMigration(file)) return file;
      const out = { ...file };
      try {
        migrate(out);
      } catch (e) {
        console.error("GENLOCK production migration failed; show left unchanged", e);
        return file;
      }
      return out;
    },
    /** ov() (the bundle's truck normaliser): pre-rig truss carts and the pre-rig venue truss at the F-type size. */
    trussData(file) {
      try {
        return migrateFile(file);
      } catch (e) {
        console.error("GENLOCK pre-rig truss update failed; show left unchanged", e);
        return file;
      }
    },
    /** qd(): scope-aware plan list and readiness on top of GENLOCK's own derivation. */
    qd(file, d) {
      if (!file?.production || !d) return d;
      const hit = qdCache.get(d);
      if (hit) return hit;
      let out = d;
      try {
        const R3 = readiness(file, { plan: d.plan, appReadiness: d.readiness });
        out = { ...d, plan: scopedPlan(file, d.plan), planReadiness: { done: R3.done, total: R3.total, pct: R3.pct }, production: R3 };
      } catch (e) {
        console.error("GENLOCK readiness", e);
      }
      qdCache.set(d, out);
      return out;
    },
    /** Guide: a guide step for a department applies only when that department is in scope. */
    guideIn(file, k, dflt) {
      if (!file?.production) return dflt;
      const map = { screens: ["screens"], racks: ["engineering", "servers", "switching", "cameras"] };
      if (!map[k]) return dflt;
      return map[k].some((d) => isActive(file, d)) || k === "racks" && Object.keys(file.racks ?? {}).length > 0;
    },
    /** Home workspace strip: hide cards for work that does not apply. */
    homeCard(file, key2) {
      if (!file?.production) return true;
      if (key2 === "screens") return isActive(file, "screens");
      if (key2 === "racks") return Object.keys(file.racks ?? {}).length > 0 || ["engineering", "servers", "switching"].some((d) => isActive(file, d));
      if (key2 === "binder") return true;
      return !isEmptyScope(file);
    }
    // UI hooks are filled in by ui/index.js
  };
  function ensure(file) {
    return hooks.iv(file);
  }
  var GLProd = {
    VERSION,
    registry: registry_exports,
    model: model_exports,
    equipment: equipment_exports,
    connections: connections_exports,
    calc: calc_exports,
    readiness: readiness_exports,
    templates: templates_exports,
    migrate: migrate_exports,
    exports: exports_exports,
    hooks,
    eng: eng_exports,
    truss: truss_exports,
    version: version_exports,
    api,
    ensure
  };

  // src/production/ui/css.js
  var CSS = `
.glp{--glp-c:var(--color-brand-seafoam);color:var(--color-text);font-family:var(--font-body)}
.glp *{box-sizing:border-box}
.glp-page{padding:20px 24px 48px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.glp h2,.glp h3,.glp h4{font-family:var(--font-heading);margin:0;font-weight:600}
.glp h2{font-size:20px}.glp h3{font-size:15px}.glp h4{font-size:13px}
.glp-cap{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim)}
.glp-dim{color:var(--color-text-muted);font-size:12.5px}
.glp-faint{color:var(--color-text-dim);font-size:11.5px}
.glp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.glp-sp{flex:1}
.glp-panel{background:var(--color-panel);border:1px solid var(--color-border);border-radius:var(--radius-card);padding:14px 16px}
.glp-panel>*+*{margin-top:10px}
.glp-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.glp-bar{border-top:3px solid var(--glp-c)}
.glp-btn{height:32px;padding:0 12px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-panel-raised);color:var(--color-text);font:inherit;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;text-decoration:none}
.glp-btn:hover{background:var(--color-hover)}
.glp-btn:disabled{opacity:.45;cursor:default}
.glp-btn[data-primary]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 16%,var(--color-panel-raised))}
.glp-btn[data-danger]{border-color:color-mix(in srgb,var(--status-fail) 60%,transparent);color:var(--status-fail)}
.glp-btn[data-small]{height:26px;padding:0 8px;font-size:11.5px}
.glp-link{color:var(--color-focus);cursor:pointer;background:none;border:0;padding:0;font:inherit;font-size:12.5px;text-decoration:none}
.glp-link:hover{text-decoration:underline}
.glp-pill{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:var(--radius-pill);border:1px solid var(--color-control);font-family:var(--font-mono);font-size:10.5px;color:var(--color-text-soft);white-space:nowrap}
.glp-pill[data-tone=ok]{border-color:color-mix(in srgb,var(--status-pass) 55%,transparent);color:var(--status-pass)}
.glp-pill[data-tone=warn]{border-color:color-mix(in srgb,var(--status-marginal) 55%,transparent);color:var(--status-marginal)}
.glp-pill[data-tone=bad]{border-color:color-mix(in srgb,var(--status-fail) 55%,transparent);color:var(--status-fail)}
.glp-pill[data-tone=info]{border-color:color-mix(in srgb,var(--status-info) 55%,transparent);color:var(--status-info)}
.glp-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.glp-card{background:var(--color-panel);border:1px solid var(--color-border);border-top:3px solid var(--glp-c);border-radius:var(--radius-card);padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.glp-card b{font-family:var(--font-heading);font-size:15px}
.glp-card[data-off]{border-top-color:var(--color-control);opacity:.85}
.glp-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.glp-stat{display:flex;flex-direction:column;gap:1px}
.glp-stat strong{font-family:var(--font-heading);font-size:18px;font-weight:600}
.glp-stat small{font-size:10.5px;color:var(--color-text-dim)}
.glp-meter{height:5px;border-radius:3px;background:var(--color-control);overflow:hidden}
.glp-meter i{display:block;height:100%;background:var(--glp-c)}
.glp-empty{border:1px dashed var(--color-control-strong);border-radius:var(--radius-panel);padding:28px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.glp-empty h3{font-size:18px}
.glp-ws{display:grid;grid-template-columns:260px minmax(0,1fr);gap:16px;align-items:start}
@media (width<=900px){.glp-ws{grid-template-columns:minmax(0,1fr)}}
.glp-list{display:flex;flex-direction:column;gap:4px}
.glp-li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:var(--radius-control);border:1px solid transparent;background:none;color:var(--color-text);font:inherit;font-size:13px;text-align:left;cursor:pointer;width:100%}
.glp-li:hover{background:var(--color-hover)}
.glp-li[aria-current=true]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,transparent)}
.glp-li small{margin-left:auto;color:var(--color-text-dim);font-family:var(--font-mono);font-size:10.5px}
.glp-tabs{display:flex;gap:2px;border-bottom:1px solid var(--color-border);flex-wrap:wrap}
.glp-tab{background:none;border:0;border-bottom:2px solid transparent;padding:8px 10px;color:var(--color-text-muted);font:inherit;font-size:12.5px;cursor:pointer}
.glp-tab[aria-selected=true]{color:var(--color-text);border-bottom-color:var(--glp-c)}
.glp-table{width:100%;border-collapse:collapse;font-size:12.5px}
.glp-table th{text-align:left;font-family:var(--font-mono);font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500;padding:6px 8px;border-bottom:1px solid var(--color-border)}
.glp-table td{padding:6px 8px;border-bottom:1px solid var(--color-border);vertical-align:middle}
.glp-table tr[data-muted] td{opacity:.55}
.glp-num{font-family:var(--font-mono);text-align:right;white-space:nowrap}
.glp input,.glp select,.glp textarea{background:var(--color-bg-deep);border:1px solid var(--color-control);border-radius:var(--radius-control);color:var(--color-text);font:inherit;font-size:12.5px;padding:5px 8px;min-width:0}
.glp input[type=number]{width:72px}
.glp input[type=checkbox]{width:auto}
.glp textarea{width:100%;min-height:60px}
.glp label.glp-f{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--color-text-muted)}
.glp-ns input,.glp-ns textarea,.glp label.glp-f>input:not([type=checkbox]),.glp label.glp-f>select,.glp label.glp-f>textarea{width:100%;box-sizing:border-box}
.glp-form{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.glp-note{padding:8px 10px;border-radius:var(--radius-control);border:1px solid color-mix(in srgb,var(--status-marginal) 45%,transparent);color:var(--status-marginal);font-size:12px}
.glp-ok{color:var(--status-pass)}.glp-bad{color:var(--status-fail)}.glp-warn{color:var(--status-marginal)}
.glp-req{display:flex;gap:8px;align-items:baseline;font-size:12.5px;padding:4px 0}
.glp-req i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--status-fail);transform:translateY(-1px)}
.glp-req[data-done] i{background:var(--status-pass)}
.glp-veil{position:fixed;inset:0;background:rgba(5,8,12,.72);z-index:1500;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;overflow:auto}
.glp-modal{width:min(760px,100%);background:var(--color-panel);border:1px solid var(--color-border-strong);border-radius:var(--radius-sheet);box-shadow:0 24px 64px rgba(0,0,0,.6)}
.glp-modal>header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--color-border)}
.glp-modal>section{padding:16px 18px;display:flex;flex-direction:column;gap:12px;max-height:70vh;overflow:auto}
.glp-modal>footer{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--color-border);flex-wrap:wrap}
.glp-dept{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:var(--radius-card);border:1px solid var(--color-control);background:var(--color-panel-raised);cursor:pointer;text-align:left;color:var(--color-text);font:inherit;min-width:0}
.glp-dept[aria-pressed=true]{border-color:var(--glp-c);box-shadow:inset 0 0 0 1px var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,var(--color-panel-raised))}
.glp-dept b{font-family:var(--font-heading);font-size:14px}
.glp-dept small{color:var(--color-text-dim);font-size:11px}
.glp-subs{display:flex;gap:10px;flex-wrap:wrap;padding:4px 0 0}
.glp-subs label{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--color-text-soft)}
.glp-ns{display:flex;flex-direction:column;gap:12px;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:12px;margin:4px 0}
.glp-ns legend,.glp-ns h4{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500}
.glp-ns .glp-depts{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.glp-dash{display:flex;flex-direction:column;gap:12px;margin:0 0 14px}
.glp-strip{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;color:var(--color-text-muted)}
.glp-strip b{color:var(--color-text);font-family:var(--font-heading)}
.glp-gate{max-width:640px;margin:10vh auto;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center;padding:24px}
.glp-badge{font-family:var(--font-mono);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;padding:1px 6px;border-radius:4px;border:1px solid var(--color-control);color:var(--color-text-muted)}
.glp-badge[data-k=calculated]{border-color:color-mix(in srgb,var(--status-info) 50%,transparent);color:var(--status-info)}
.glp-badge[data-k=template],.glp-badge[data-k=package]{border-color:color-mix(in srgb,var(--color-brand-seafoam) 50%,transparent);color:var(--color-brand-seafoam)}
.glp-badge[data-k=migrated]{border-color:color-mix(in srgb,var(--color-cue-amber) 50%,transparent);color:var(--color-cue-amber)}
.glp-badge[data-k=shared]{border-color:color-mix(in srgb,var(--tool-racks) 55%,transparent);color:var(--tool-racks)}
#glp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2100;max-width:min(560px,calc(100vw - 32px));padding:10px 14px;border-radius:10px;background:#141a21;border:1px solid var(--status-pass);color:var(--color-text);font:13px/1.4 var(--font-body);box-shadow:0 12px 32px rgba(0,0,0,.5)}
#glp-toast[data-bad="1"]{border-color:var(--status-marginal)}
/* ---- engineering (gle-) ---- */
.gle-hdr{display:inline-block;white-space:nowrap;margin-left:6px;padding:1px 6px;border-radius:999px;font:600 10.5px var(--font-mono);border:1px solid color-mix(in srgb,var(--status-pass) 55%,transparent);color:var(--status-pass)}
.gle-hdr[data-bad]{border-color:color-mix(in srgb,var(--status-fail,#e5484d) 60%,transparent);color:var(--status-fail,#e5484d)}
.gle-hdr[data-warn]{border-color:var(--border-subtle,#3a3f45);color:var(--text-muted,#9aa3ad)}
.gle-hdr:hover{text-decoration:none;filter:brightness(1.2)}
.gle-h{font:600 14px var(--font-display,inherit);margin:14px 0 6px}
.gle-ready{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.gle-rcard{background:var(--color-panel);border:1px solid var(--color-border);border-radius:var(--radius-card);padding:10px 12px;display:grid;gap:6px}
.gle-rcard[data-open]{grid-column:1/-1}
.gle-blockers,.gle-list{margin:4px 0;padding-left:18px;display:grid;gap:4px;font-size:12.5px}
.gle-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px;margin-top:10px}
.gle-kv{display:grid;grid-template-columns:max-content 1fr;gap:5px 12px;font-size:12.5px;align-items:center}
.gle-kv>span:nth-child(odd){color:var(--color-text-muted)}
.gle-search{width:100%;max-width:420px;margin:8px 0}
.gle-sig{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;white-space:nowrap}
.gle-tab{margin-top:10px}
.gle-elev-wrap{display:grid;grid-template-columns:minmax(0,auto) minmax(280px,360px);gap:14px;align-items:start}
.gle-elev{max-width:100%;height:auto;background:var(--color-bg-deep);border-radius:6px}
.gle-elev .gle-rail{fill:#0b0e13;stroke:var(--color-control)}.gle-elev .gle-u{fill:transparent;stroke:#1c232c}.gle-elev .gle-u[data-busy=depth]{fill:url(#none);fill:#151b22}
.gle-elev .gle-un{fill:var(--color-text-dim);font:10px var(--font-mono)}
.gle-devbox{fill:#18202a;stroke:#3a4350}.gle-panelbox{fill:#12302d;stroke:#2f6f67}
.gle-dev{cursor:grab}.gle-dev[data-sel] .gle-devbox{stroke:var(--color-focus);stroke-width:2}
.gle-devname{fill:var(--color-text);font:600 11px var(--font-body)}.gle-faint{fill:var(--color-text-dim);font:10px var(--font-body)}
.gle-chip{stroke:#0b0e13}
.gle-insp{display:grid;gap:8px;position:sticky;top:8px}.gle-insp-dev{display:grid;gap:6px;border-top:1px solid var(--color-border);padding-top:8px}
.gle-ports{list-style:none;margin:0;padding:0;display:grid;gap:3px;font-size:12px;max-height:320px;overflow:auto}
.gle-tools{flex-wrap:wrap;gap:10px}
.gle-canvas{overflow:auto;border:1px solid var(--color-border);border-radius:8px;background:var(--color-bg-deep);max-height:70vh}
.gle-wrow{fill:#10151b;stroke:#222a34}.gle-wrow[data-sel]{stroke:var(--color-focus)}
.gle-port rect{fill:#141a21;stroke-width:1.5}.gle-port text{fill:var(--color-text-soft);font:9.5px var(--font-mono);pointer-events:none}
.gle-port{cursor:crosshair}.gle-port[data-pick] rect{fill:#1d3b36;stroke:#7fd6cf;stroke-width:2.5}.gle-port:focus rect{stroke:var(--color-focus)}
.gle-cable{cursor:pointer}.gle-cable:hover path,.gle-cable[data-focus] path{stroke-width:4}
.gle-clbl{fill:var(--color-text);font:9.5px var(--font-mono);paint-order:stroke;stroke:#0b0e13;stroke-width:3px}
.gle-scroll{overflow:auto}.gle-sched tr[data-focus] td{background:#1d3b36}.gle-actions{white-space:nowrap}
.gle-connect{grid-template-columns:repeat(2,minmax(0,1fr))}.gle-connect .gle-kv{grid-column:1/-1}
.gle-trace{display:grid;gap:10px;max-height:70vh;overflow:auto}.gle-path{border:1px solid var(--color-border);border-radius:8px;padding:8px 10px}
.gle-hops{margin:6px 0;padding-left:20px;display:grid;gap:2px;font-size:12.5px}.gle-hops li.gle-hop-cable,.gle-hops li.gle-hop-link,.gle-hops li.gle-hop-route{list-style:'\u2193  ';color:var(--color-text-muted)}
.gle-assume{margin:4px 0;padding-left:18px;font-size:11.5px;color:var(--status-marginal)}
.gle-board{display:grid;gap:8px}.gle-blocks{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.gle-block{background:var(--color-panel);border:1px solid var(--color-border);border-radius:8px;padding:8px 10px;display:grid;gap:6px}
.gle-subblock{display:grid;gap:3px}.gle-chips{display:flex;flex-wrap:wrap;gap:4px}
.gle-pchip{font:10.5px var(--font-mono);padding:4px 6px;min-width:34px;border-radius:5px;border:1.5px solid var(--sig,#555);background:#10151b;color:var(--color-text);cursor:pointer}
.gle-pchip[data-used]{opacity:.45}.gle-pchip[data-pick]{background:#1d3b36;outline:2px solid #7fd6cf}
.gle-pp{display:grid;gap:10px}.gle-ppsvg{background:#0b0e13;border-radius:6px;max-width:100%;height:auto}
.gle-ppbody{fill:#151b22;stroke:#3a4350}.gle-ppc{cursor:pointer}.gle-ppc circle{fill:#0b0e13;stroke-width:3}.gle-ppc circle[data-used]{fill:#1d3b36}.gle-ppc circle[data-spare]{stroke-dasharray:3 2}
.gle-ppc[data-sel] circle,.gle-ppc[data-sel] rect{stroke:#fff;stroke-width:3.5}.gle-ppblank{fill:#222a34;stroke:#3a4350}
.gle-ppn{fill:var(--color-text);font:9px var(--font-mono);pointer-events:none}.gle-ppl{fill:var(--color-text-dim);font:8px var(--font-body);pointer-events:none}.gle-ppx{fill:var(--status-marginal);font:bold 11px sans-serif}
.gle-insp2{display:grid;gap:8px}
.glp-crew-host{padding:24px;color:var(--color-text-muted)}
@media (width<=900px){.gle-elev-wrap{grid-template-columns:1fr}.gle-connect{grid-template-columns:1fr}}

.gle-hdr-add{border-color:color-mix(in srgb,var(--accent,#2dd4bf) 60%,transparent);color:var(--accent,#2dd4bf)}
.gle-split{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);gap:14px;align-items:start}
@media (max-width:900px){.gle-split{grid-template-columns:1fr}}
.gle-libwrap{max-height:62vh;overflow:auto;margin-top:8px}
.gle-lib tbody tr{cursor:pointer}
.gle-lib tbody tr:hover{background:color-mix(in srgb,var(--accent,#2dd4bf) 7%,transparent)}
.gle-lib tbody tr[data-sel]{background:color-mix(in srgb,var(--accent,#2dd4bf) 16%,transparent)}
.gle-addform{position:sticky;top:64px;display:flex;flex-direction:column;gap:8px}
.gle-addform h3{margin:0}
.gle-result{margin-top:10px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--status-pass,#3ecf8e) 50%,transparent);border-radius:8px;background:color-mix(in srgb,var(--status-pass,#3ecf8e) 8%,transparent)}
.gle-checks{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0 10px}
.gle-paste{width:100%;margin:8px 0;font:12px var(--font-mono,monospace);background:var(--surface-2,#15191d);color:inherit;border:1px solid var(--border-subtle,#2a3036);border-radius:6px;padding:8px}
tr[data-skip]{opacity:.45}
@media (min-width:701px){.ocplan-btn:has(.gle-hdr){max-width:none!important;width:auto!important;flex-shrink:0!important}}
@media (max-width:700px){.gle-hdr{display:none}}

.gle-flow{overflow:auto;max-height:72vh;border:1px solid var(--border-subtle,#2a3036);border-radius:8px;background:var(--surface-1,#0f1215)}
.gle-flow svg{display:block;touch-action:none}
.gle-fn{cursor:grab}
.gle-fn rect{fill:var(--surface-2,#1b2026);stroke:var(--border-subtle,#3a434c);stroke-width:1.2}
.gle-fn[data-panel] rect{stroke-dasharray:4 3}
.gle-fn[data-sel] rect{stroke:var(--accent,#2dd4bf);stroke-width:2}
.gle-fn:focus-visible rect{stroke:var(--accent,#2dd4bf);stroke-width:2}
.gle-fn text{fill:var(--color-text,#e8ecef);font:600 11.5px var(--font-sans,system-ui);pointer-events:none}
.gle-fn .gle-fsub{fill:var(--text-muted,#9aa3ad);font:9.5px var(--font-mono,monospace)}
.gle-fe{cursor:pointer}
.gle-fe .gle-fhit{stroke:transparent;stroke-width:12;fill:none}
.gle-fe[data-dim]{opacity:.18}
.gle-fe:hover path:not(.gle-fhit),.gle-fe:focus-visible path:not(.gle-fhit){stroke-width:3}
.gle-flbl{fill:var(--color-text,#cfd6dc);font:9px var(--font-mono,monospace);paint-order:stroke;stroke:#0b0e13;stroke-width:3px;pointer-events:none}
.gle-fsel{margin-top:10px}
.gle-side{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:12px;display:grid;gap:10px;align-content:start}
.gle-side h3,.gle-card h3{margin:0;font-size:14px}
.gle-card{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:10px 12px;margin:8px 0;display:grid;gap:6px}
.gle-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.gle-form label{display:grid;gap:3px;font-size:12px;color:#9aa3ad}
.gle-form label.glp-row{display:flex;grid-column:1/-1;color:inherit}
.glp .gle-form input,.glp .gle-form select{min-width:0;width:100%;box-sizing:border-box}
.glp .gle-form label.glp-row input{width:auto}
.gle-cand{max-height:300px;display:grid;gap:4px;font-size:12.5px}
.gle-cand label{gap:6px;align-items:center}
.gle-warn{background:#3a2a12;border:1px solid #6b4a1a;color:#f5d9a6;border-radius:8px;padding:8px 10px}
.gle-route-table tr[data-sel] td,.glp-table tr[data-sel] td{background:#1d3b36}
.gle-venue{background:#0f1215;border:1px solid #2a323a;border-radius:8px;max-width:100%;height:auto}
.gle-venue[data-adding]{cursor:crosshair;outline:2px solid #2dd4bf}
.gle-venue rect{fill:#1b2026;stroke:#3a434c}
.gle-venue g[data-end] rect{fill:#134e4a;stroke:#2dd4bf}
.gle-venue text{font:9.5px system-ui,sans-serif;fill:#cfd6dc;paint-order:stroke;stroke:#0b0e13;stroke-width:3px}
.gle-route{fill:none;stroke:#2dd4bf;stroke-width:2.5}
.gle-route[data-est]{stroke-dasharray:6 4;stroke:#fbbf24}
.gle-wp{fill:#2dd4bf;stroke:#0b0e13;stroke-width:1.5}
.gle-exports td{vertical-align:top}.gle-exports td:first-child{max-width:640px}
.gle-card[data-draft]{border-color:#6b4a1a}
.gle-lprev{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin-top:8px}
.gle-lbl{background:#fff;color:#111;border-radius:6px;padding:8px;display:flex;justify-content:space-between;gap:6px;min-height:90px;font-size:11px}
.gle-lbl b{font-size:18px}.gle-lm{font:9px ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
.gle-lqr svg{width:78px;height:78px}
.gle-crew{max-width:760px;margin:0 auto}
.gle-crew-top{display:grid;gap:6px;margin-bottom:10px}.gle-crew-top label{display:grid;gap:4px;font-size:12px;color:#9aa3ad}
.glp .gle-crew input,.glp .gle-crew select{font-size:16px;padding:10px 12px;width:100%;box-sizing:border-box}
.gle-crew-filters{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:8px 12px;margin-bottom:10px}.gle-crew-filters summary{cursor:pointer;font-weight:600;padding:6px 0}
.gle-task{background:#14181d;border:1px solid #2a323a;border-radius:12px;padding:14px;margin:10px 0;display:grid;gap:10px}
.gle-task[data-fault]{border-color:#b45454}
.gle-task header{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.gle-task-id{font-size:22px;letter-spacing:.02em}
.gle-task-ends{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gle-task-ends div{display:grid;gap:2px;background:#0f1215;border-radius:8px;padding:8px}
.gle-task-ends small{color:#2dd4bf;font-weight:700;letter-spacing:.08em}.gle-task-ends b{font-size:15px}
.gle-task-meta{display:grid;gap:2px;font-size:13px;color:#cfd6dc}
.gle-task-actions{display:flex;flex-wrap:wrap;gap:8px}
.glp .gle-task-actions .glp-btn{min-height:48px;min-width:96px;font-size:15px;padding:10px 14px;justify-content:center;display:inline-flex;align-items:center}
.gle-task-report{display:grid;gap:8px}.gle-task-note{display:grid;gap:4px;font-size:12px;color:#9aa3ad}
@media (max-width:520px){.gle-task-ends{grid-template-columns:1fr}.glp .gle-task-actions .glp-btn{flex:1 1 40%}}
.glp-fold-h{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;cursor:pointer;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-soft);padding:6px 10px 2px;border-radius:6px}
.glp-fold-h:hover{color:var(--color-text);background:var(--color-hover)}
.glp-fold-h:focus-visible{outline:2px solid var(--color-focus);outline-offset:-2px}
.glp-fold-car{font-size:9px;display:inline-block;transition:transform .15s}
.glp-fold[data-folded] .glp-fold-car{transform:rotate(-90deg)}
.glp-fold-n{margin-left:auto;font-family:var(--font-mono);font-size:10px;color:var(--color-text-dim);letter-spacing:0}
.glp-fold-list{display:grid;gap:1px}
.glp-trello{width:min(820px,100%)}
.glp-trello textarea{width:100%;min-height:220px;resize:vertical;font-family:var(--font-mono);font-size:12px;line-height:1.5;padding:8px 10px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-bg-deep);color:var(--color-text)}
.glp-trello input,.glp-trello select{height:32px;padding:0 10px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-bg-deep);color:var(--color-text);font:inherit;font-size:12.5px;min-width:0}
.glp-trello input[aria-invalid=true]{border-color:var(--status-fail)}
.glp-trello .glp-f{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--color-text-soft)}
.glp-trello-mode{margin:0;padding:8px 12px;border-radius:var(--radius-control);border:1px solid color-mix(in srgb,var(--status-info) 50%,transparent);background:color-mix(in srgb,var(--status-info) 8%,transparent);font-size:12.5px;color:var(--color-text-soft)}
.glp-trello-ok{margin:0;color:var(--status-pass);font-size:12.5px}
.glp-trello-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}
.glp-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:10px;border:1px solid var(--color-border-strong);background:var(--color-bg-deep);align-self:flex-start}
.glp-tabs button{height:28px;padding:0 12px;border:0;border-radius:7px;background:none;color:var(--color-text-muted);font:inherit;font-size:12px;cursor:pointer}
.glp-tabs button[aria-selected=true]{background:var(--color-hover);color:var(--color-text);box-shadow:inset 0 0 0 1px var(--color-control)}
.occk:has(>.glp-trello-btn){grid-template-columns:1fr auto auto!important}
.glp-trello-btn{background:none;cursor:pointer;font:inherit;color:var(--color-text-soft);opacity:.85}
.glp-trello-btn:hover{opacity:1}
.grf-modes{margin-bottom:8px}
.grf-wrap{display:grid;grid-template-columns:minmax(0,auto) minmax(280px,360px);gap:14px;align-items:start}
.grf-canvas{max-height:78vh;touch-action:none}
.grf{display:block;user-select:none;-webkit-user-select:none}
.grf-hint{min-height:18px;margin:4px 0 6px}.grf-path{color:var(--color-text-soft);font-family:var(--font-mono);font-size:11px}
.grf-case{fill:#07090c;stroke:#2a313b;stroke-width:.05}
.grf-bay{fill:#0b0e12;stroke:#39424e;stroke-width:.05}
.grf-lane rect{fill:#0d1116;stroke:#232a33;stroke-width:.03}.grf-lane line{stroke:#2c343f;stroke-width:.09;stroke-linecap:round}
.grf-uline{stroke:#161c23;stroke-width:.02}
.grf-un{fill:var(--color-text-dim);font:.26px var(--font-mono)}
.grf-floor{stroke:#39424e;stroke-width:.05;stroke-dasharray:.2 .12}
.grf-plate{fill:#1b2028;stroke:#3a434f;stroke-width:.03}.grf-panelplate{fill:#1a2326}
.grf-unit{cursor:pointer}.grf-unit[data-sel] .grf-plate{stroke:var(--color-focus);stroke-width:.06}.grf-unit[data-back] .grf-plate{fill:#161a20}
.grf-screw{fill:#8a929d;stroke:#4a525c;stroke-width:.02}
.grf-name{fill:var(--color-text);font:600 .22px var(--font-body)}.grf-sub{fill:var(--color-text-dim);font:.18px var(--font-mono)}
.grf-jl{fill:#aab3bf;font:.15px var(--font-mono)}
.grf-q{fill:#aab3bf;font:.2px var(--font-mono)}
.grf-jack[data-dim]{opacity:.35}
.grf-jack[data-land=ok] .grf-halo{fill:rgba(63,191,127,.28);stroke:#3fbf7f;stroke-width:.05}
.grf-jack[data-land=warn] .grf-halo{fill:rgba(240,180,60,.22);stroke:#f0b43c;stroke-width:.05}
.grf-jack[data-land=bad]{opacity:.28}.grf-jack[data-land=bad] .grf-halo{display:none}
.grf-spot{fill:none;stroke:#7fd6cf;stroke-width:.07;animation:grf-pulse 1.4s ease-in-out infinite}
@keyframes grf-pulse{50%{stroke-opacity:.25;stroke-width:.16}}
.grf-jackhit{fill:transparent;cursor:crosshair}.grf-jackhit[data-busy]{cursor:grab}.grf-jackhit:focus{outline:none;stroke:var(--color-focus);stroke-width:.05}
.grf-cable{cursor:pointer}
.grf-hit{fill:none;stroke:transparent}
.grf-out{fill:none;stroke:#040507;stroke-linecap:round;stroke-linejoin:round;opacity:.9}
.grf-body{fill:none;stroke-linecap:round;stroke-linejoin:round}
.grf-sheen{fill:none;stroke:#fff;stroke-opacity:.32;stroke-linecap:round}
.grf-shortline{fill:none;stroke:#ff4d4f;stroke-dasharray:.25 .15}
.grf-cable[data-dim],.grf-plug[data-dim],.grf-flag[data-dim],.grf-exit[data-dim]{opacity:.16}
.grf-cable[data-lit] .grf-out{stroke:#fff;stroke-opacity:.55}
.grf-cable[data-kind=wrap] .grf-body{stroke-opacity:.7}
.grf-cable:focus{outline:none}.grf-cable:focus .grf-out{stroke:var(--color-focus)}
.grf-shell{fill:#252a31;stroke-width:.06}
.grf-boot{opacity:.95}
.grf-flag rect{fill:#f4f4f2;stroke:#9aa1ab;stroke-width:.015}.grf-flag text{fill:#111;font:600 .15px var(--font-mono)}.grf-flagline{stroke:#9aa1ab;stroke-width:.02}
.grf-exit{fill:var(--color-text-soft);font:.16px var(--font-mono)}
.grf-len{fill:var(--color-text);font:.17px var(--font-mono);paint-order:stroke;stroke:#07090c;stroke-width:.06px}.grf-len[data-short]{fill:#ff6b6b}
.grf-velcro{fill:#1c1f24;stroke:#5b626d;stroke-width:.02}
.grf-rope[data-far] .grf-body{stroke-dasharray:.3 .15}
.grf-legend{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px;font-size:12px}
.grf-tapes{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.grf-swatch{width:22px;height:22px;border-radius:4px;border:1px solid var(--color-control-strong);cursor:pointer;padding:0;color:var(--color-text-dim);background:var(--color-panel-raised);font-size:12px}
.grf-swatch[aria-checked=true]{outline:2px solid var(--color-focus);outline-offset:1px}
@media (prefers-reduced-motion:reduce){.grf-spot{animation:none}}
@media (width<=900px){.grf-wrap{grid-template-columns:1fr}}
`;
  function injectCss() {
    if (typeof document === "undefined" || document.getElementById("glp-css")) return;
    const s = document.createElement("style");
    s.id = "glp-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // src/production/ui/runtime.js
  var A = () => globalThis.__glApi;
  var R2 = () => A().React;
  var h = (...a) => R2().createElement(...a);
  var F2 = (...kids) => h(R2().Fragment, null, ...kids);
  var useState = (v) => R2().useState(v);
  var useMemo = (f, d) => R2().useMemo(f, d);
  var useEffect = (f, d) => R2().useEffect(f, d);
  function useFile(sel = (s) => s.file) {
    return A().store(sel);
  }
  function getFile() {
    return A().store.getState().file;
  }
  function commit(label2, fn, touched = ["home"]) {
    try {
      let result;
      A().store.getState().commit(label2, touched, (f) => {
        result = fn(f);
      });
      return { ok: true, result };
    } catch (e) {
      toast(e.message || String(e), true);
      return { ok: false, error: e.message || String(e) };
    }
  }
  function toast(msg, bad = false) {
    let t = document.getElementById("glp-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "glp-toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.dataset.bad = bad ? "1" : "";
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.hidden = true, 5e3);
  }
  var href = (tool, view) => "#" + A().Ku(tool, view);
  var prodHref = (slug) => "#" + A().Ku("production", slug);
  function Link({ to, children, ...rest }) {
    return h(A().Link, { to: to.replace(/^#/, ""), ...rest }, children);
  }
  function go(hash) {
    location.hash = hash.replace(/^#?/, "#");
  }
  function openScreenTool(wallId, view) {
    try {
      localStorage.setItem("oncue.screens.sel", wallId);
    } catch {
    }
    go(href("led", view));
  }
  var safeFileName = (name) => String(name ?? "export").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w .()+-]+/g, "-").replace(/-{2,}/g, "-").replace(/\s{2,}/g, " ").replace(/^[-. ]+|[-. ]+(?=\.[^.]+$)/g, "").trim() || "export";
  function download(name0, text, type = "text/csv") {
    const name = safeFileName(name0);
    const blob = new Blob([text], { type });
    if (globalThis.ocDownloadSave) return globalThis.ocDownloadSave(name, blob);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }
  var subs = /* @__PURE__ */ new Set();
  var modal = null;
  function openModal(m) {
    modal = m;
    subs.forEach((f) => f());
  }
  function closeModal() {
    modal = null;
    subs.forEach((f) => f());
  }
  function useModal() {
    return R2().useSyncExternalStore(
      (f) => (subs.add(f), () => subs.delete(f)),
      () => modal
    );
  }

  // src/production/ui/widgets.js
  var Btn = ({ primary, danger, small, children, ...p }) => h("button", { type: "button", className: "glp-btn", "data-primary": primary || void 0, "data-danger": danger || void 0, "data-small": small || void 0, ...p }, children);
  var LinkBtn = ({ to, primary, small, children }) => h(Link, { to, className: "glp-btn", "data-primary": primary || void 0, "data-small": small || void 0 }, children);
  var Pill = ({ tone, children, title }) => h("span", { className: "glp-pill", "data-tone": tone, title }, children);
  var Meter = ({ pct: pct3, color }) => h("div", { className: "glp-meter", role: "meter", "aria-valuenow": pct3, "aria-valuemin": 0, "aria-valuemax": 100, style: color ? { "--glp-c": color } : void 0 }, h("i", { style: { width: `${Math.max(0, Math.min(100, pct3))}%` } }));
  var Badge = ({ k, children }) => h("span", { className: "glp-badge", "data-k": k }, children);
  var Field = ({ label: label2, children, wide }) => h("label", { className: "glp-f", style: wide ? { gridColumn: "1/-1" } : void 0 }, label2, children);
  var Input = ({ value, onCommit, ...p }) => h("input", {
    defaultValue: value ?? "",
    key: String(value ?? ""),
    onBlur: (e) => e.target.value !== String(value ?? "") && onCommit(e.target.value),
    onKeyDown: (e) => e.key === "Enter" && e.currentTarget.blur(),
    ...p
  });
  var Select = ({ value, options, onChange, ...p }) => h("select", { value: value ?? "", onChange: (e) => onChange(e.target.value), ...p }, options.map(([v, l]) => h("option", { key: v, value: v }, l)));
  var Req = ({ r, fixTo }) => h(
    "div",
    { className: "glp-req", "data-done": r.done || void 0 },
    h("i", { "aria-hidden": "true" }),
    h("span", null, r.label, r.review ? " (review)" : ""),
    !r.done && fixTo && h("span", { style: { marginLeft: "auto" } }, h(Link, { to: fixTo, className: "glp-link" }, "Fix \u2192"))
  );
  function Modal({ title, children, footer, onClose = closeModal, color }) {
    return h(
      "div",
      { className: "glp glp-veil", onMouseDown: (e) => e.target === e.currentTarget && onClose() },
      h(
        "div",
        { className: "glp-modal", role: "dialog", "aria-modal": "true", "aria-label": title, style: color ? { "--glp-c": color } : void 0, onKeyDown: (e) => e.key === "Escape" && onClose() },
        h("header", null, h("h3", null, title), h("span", { className: "glp-sp" }), h(Btn, { small: true, onClick: onClose, "aria-label": "Close" }, "\xD7")),
        h("section", null, children),
        footer && h("footer", null, footer)
      )
    );
  }
  function ModalHost() {
    const m = useModal();
    return m ? h(m.component, m.props ?? {}) : null;
  }
  var Empty = ({ title, children }) => h("div", { className: "glp-empty" }, h("h3", null, title), children);
  var Stat = ({ n, label: label2 }) => h("div", { className: "glp-stat" }, h("strong", null, n), h("small", null, label2));

  // src/production/ui/walls.js
  function makeWall(file, name) {
    const id = uid();
    file.ledWalls = file.ledWalls ?? {};
    file.ledWalls[id] = {
      id,
      name,
      tileProfileId: "",
      cols: 16,
      rows: 9,
      sparesPct: 5,
      rigging: "flown",
      power: { entry: "top", tilesPerCircuit: 1, volts: 208, breakerAmps: 20, breakouts: [] },
      data: { mode: "auto", order: "col", start: "tr", pxPerPort: 525e3, xdCount: 1, fibre: {}, strings: [] },
      transport: { mode: "touring", frameW: 2, frameH: 2, framesPerCart: 4 }
    };
    return id;
  }

  // src/production/ui/scope.js
  var deptSlug = (id) => id;
  var deptHref = (id) => prodHref(deptSlug(id));
  var DESC = {
    screens: "LED walls and screen systems: design, processing, data, power, cable & support gear.",
    rigging: "Truss, motors, ground support and rigging hardware. Planning only.",
    ppu: "Cameras, switching and engineering. Pick any combination.",
    servers: "Media servers and playback systems, outputs and support gear.",
    additional: "Standalone equipment that is not part of another department."
  };
  function DeptPicker({ value, onToggle, locked = [], archived = [] }) {
    const sel = new Set(value);
    return h(
      "div",
      { className: "glp-depts" },
      topLevel().map((d) => {
        const kids = childrenOf(d.id);
        const on = d.container ? kids.some((k) => sel.has(k.id)) : sel.has(d.id);
        const isLocked = !d.container && locked.includes(d.id);
        return h(
          "div",
          { key: d.id, className: "glp-dept", "aria-pressed": on || isLocked, style: { "--glp-c": d.color }, role: d.container ? "group" : void 0, "aria-label": d.name },
          h("button", {
            type: "button",
            className: "glp-link",
            style: { color: "inherit", textAlign: "left" },
            disabled: isLocked,
            "aria-pressed": on || isLocked,
            onClick: () => d.container ? onToggle(kids[0].id, !on, kids.map((k) => k.id)) : onToggle(d.id, !on)
          }, h("b", null, `${on || isLocked ? "\u2713" : "+"} ${d.name}`)),
          h("small", null, isLocked ? "Already in this show" : archived.includes(d.id) ? "Archived: adding restores it" : DESC[d.id]),
          kids.length > 0 && h("div", { className: "glp-subs" }, kids.map((k) => h("label", { key: k.id }, h("input", { type: "checkbox", checked: sel.has(k.id) || locked.includes(k.id), disabled: locked.includes(k.id), onChange: (e) => onToggle(k.id, e.target.checked) }), k.name)))
        );
      })
    );
  }
  function AddDepartmentModal({ preset = [] }) {
    const f = useFile();
    const [sel, setSel] = useState(preset);
    const active = activeDepts(f);
    const archived = archivedDepts(f);
    const toggle = (id, on, group) => {
      if (group && !on) return setSel(sel.filter((x2) => !group.includes(x2)));
      setSel(on ? [.../* @__PURE__ */ new Set([...sel, id])] : sel.filter((x2) => x2 !== id));
    };
    const add = () => {
      const names = sel.map((id) => getDept(id).name).join(", ");
      const r = commit(`Add ${names} to the production scope`, (d) => setScope(d, sel));
      if (r.ok) {
        closeModal();
        toast(`${names} added. Its workspace is empty until you add systems or equipment.`);
        if (sel.length === 1) location.hash = deptHref(sel[0]);
      }
    };
    return h(
      Modal,
      {
        title: "Add department",
        footer: F2(h(Btn, { primary: true, disabled: !sel.length, onClick: add }, sel.length ? `Add ${sel.length} department${sel.length > 1 ? "s" : ""}` : "Pick a department"), h(Btn, { onClick: closeModal }, "Cancel"))
      },
      h("p", { className: "glp-dim" }, "Adding a department creates its empty workspace, adds it to navigation and the dashboard, and registers its readiness checks. No equipment is added unless you apply a template or package."),
      h("div", { className: "glp-ns" }, h(DeptPicker, { value: sel, onToggle: toggle, locked: active, archived }))
    );
  }
  var openAddDepartment = (preset) => openModal({ component: AddDepartmentModal, props: { preset } });
  function RemovalModal({ dept }) {
    const f = useFile();
    const d = getDept(dept);
    const imp = removalImpact(f, dept, (x2) => readiness(x2));
    const others = activeDepts(f).filter((x2) => x2 !== dept);
    const [mode, setMode] = useState("move-shared");
    const [to, setTo] = useState(others[0] ?? "");
    const L = (n, label2, list) => h("li", null, h("b", null, n), " ", label2, list?.length ? h("span", { className: "glp-faint" }, ` \xB7 ${list.slice(0, 6).join(", ")}${list.length > 6 ? "\u2026" : ""}`) : null);
    const go2 = () => {
      const r = commit(imp.populated ? `Archive ${d.name}` : `Remove ${d.name} from the scope`, (x2) => archiveDepartment(x2, dept, { shared: mode, reassignTo: to }));
      if (r.ok) {
        closeModal();
        toast(imp.populated ? `${d.name} archived. Restore it any time from Production scope.` : `${d.name} removed from the scope.`);
        if (location.hash.includes(`/production/${dept}`)) location.hash = prodHref("scope");
      }
    };
    return h(
      Modal,
      {
        title: `Remove ${d.name}?`,
        color: d.color,
        footer: F2(
          h(Btn, { primary: true, onClick: go2 }, imp.populated ? "Archive department" : "Remove from scope"),
          h(Btn, { onClick: closeModal }, "Cancel")
        )
      },
      imp.populated ? F2(
        h("p", { className: "glp-dim" }, `${d.name} has records. It will be archived, not deleted: everything stays in the show file and Restore brings it back as it was. LED designs, racks, cables and truck cases made in the other tools are never touched.`),
        h(
          "ul",
          { className: "glp-dim" },
          L(imp.systems.length, "systems", imp.systems.map((s) => s.name)),
          L(imp.equipment.length, "equipment records owned", imp.equipment.map((e) => e.name)),
          L(imp.shared.length, "shared with other departments", imp.shared.map((e) => e.name)),
          L(imp.connections.length, "cross-department connections"),
          L(imp.cases.length + imp.legacyCases.length, "case assignments"),
          L(imp.racks.length, "racks assigned"),
          L(imp.rentalworks.length, "RentalWorks-linked records"),
          L(imp.approvals.length, "confirmed records"),
          L(imp.legacyData.length, "linked LED wall designs (kept as they are)")
        ),
        imp.readiness && h("p", { className: "glp-dim" }, `Readiness: ${imp.readiness.before.pct}% (${imp.readiness.before.total} checks) \u2192 ${imp.readiness.after.pct}% (${imp.readiness.after.total} checks).`),
        imp.shared.length > 0 && h(
          "div",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, "Shared equipment"),
          h("label", { className: "glp-row" }, h("input", { type: "radio", name: "glp-sh", checked: mode === "move-shared", onChange: () => setMode("move-shared") }), "Move to Shared resources (still counted once, other departments keep it)"),
          others.length > 0 && h(
            "label",
            { className: "glp-row" },
            h("input", { type: "radio", name: "glp-sh", checked: mode === "reassign", onChange: () => setMode("reassign") }),
            "Reassign to ",
            h(Select, { value: to, onChange: setTo, options: others.map((o) => [o, getDept(o).name]) })
          )
        )
      ) : h("p", { className: "glp-dim" }, `${d.name} has no systems, equipment or connections, so it is simply taken out of the scope.`)
    );
  }
  var openRemoval = (dept) => openModal({ component: RemovalModal, props: { dept } });
  function DependencyControl({ dep }) {
    const set2 = (status, provider) => commit(`${dep.label}: ${status}`, (x2) => setDependency(x2, dep.key, { status, provider }));
    const tone = { internal: "ok", external: "info", na: "info", outstanding: "bad" }[dep.status];
    const dn = getDept(dep.satisfiedBy);
    return h(
      "div",
      { className: "glp-row" },
      h(Pill, { tone }, dep.status === "outstanding" ? "Outstanding" : dep.status === "internal" ? `Internal \xB7 ${dn.name}` : dep.status === "external" ? `External \xB7 ${dep.provider ?? "supplier"}` : "Not applicable"),
      h("span", { className: "glp-dim" }, dep.label),
      h("span", { className: "glp-sp" }),
      !isActive(getFile(), dep.satisfiedBy) && h(Btn, { small: true, onClick: () => openAddDepartment([dep.satisfiedBy]) }, `+ Add ${dn.name}`),
      h(Select, { value: dep.status === "external" ? dep.provider ?? PROVIDERS[0] : "", onChange: (v) => v ? set2("external", v) : set2("outstanding", null), options: [["", "Supplied by\u2026"], ...PROVIDERS.map((p) => [p, p])], "aria-label": "Record external provider" }),
      h(Btn, { small: true, onClick: () => set2("na", null) }, "Not applicable")
    );
  }
  var gated = /* @__PURE__ */ new WeakMap();
  var gatedBySig = /* @__PURE__ */ new Map();
  function Gate({ depts, tool }) {
    const names = depts.map((d) => getDept(d).name);
    return h(
      "div",
      { className: "glp glp-gate" },
      h("span", { className: "glp-cap" }, "Not in this show"),
      h("h2", null, `${names.join(" / ")} ${names.length > 1 ? "are" : "is"} not in this show's production scope`),
      h("p", { className: "glp-dim" }, `This ${A().toolName(tool)} workspace belongs to ${names.join(" or ")}. Add the department to work here, or go back to the show.`),
      h(
        "div",
        { className: "glp-row", style: { justifyContent: "center" } },
        depts.map((d) => h(Btn, { key: d, primary: true, onClick: () => commit(`Add ${getDept(d).name}`, (x2) => addDepartment(x2, d)) }, `+ Add ${getDept(d).name}`)),
        h(Link, { to: prodHref("scope"), className: "glp-btn" }, "Production scope"),
        h(Link, { to: "/", className: "glp-btn" }, "Home")
      )
    );
  }
  function routeGate(toolKey, slug, src, comp) {
    const tool = src ?? toolKey;
    const depts = deptForTool(tool, slug);
    if (!depts || !comp) return comp;
    const key2 = depts.join(",") + "|" + tool;
    let byComp = gated.get(comp);
    if (!byComp) gated.set(comp, byComp = /* @__PURE__ */ new Map());
    if (byComp.has(key2)) return byComp.get(key2);
    const Wrapped = (props) => {
      const f = useFile();
      if (!f.production || depts.some((d) => isActive(f, d))) return h(comp, props);
      return h(Gate, { depts, tool });
    };
    Wrapped.displayName = "GLProdGate";
    byComp.set(key2, Wrapped);
    gatedBySig.set(key2, Wrapped);
    return Wrapped;
  }
  var META = [
    ["client", "Client", "text"],
    ["location", "Location", "text"],
    ["showDates", "Show dates", "text"],
    ["loadInDate", "Load-in date", "date"],
    ["loadOutDate", "Load-out date", "date"],
    ["projectLead", "Project lead", "text"],
    ["jobNumber", "Job number", "text"]
  ];
  function NewShowScope({ l, u }) {
    const meta = l.glMeta ?? {};
    const scope = l.glScope ?? [];
    const setMeta = (k, v) => u({ ...l, glMeta: { ...meta, [k]: v } });
    const toggle = (id, on, group) => {
      let next = group && !on ? scope.filter((x2) => !group.includes(x2)) : on ? [.../* @__PURE__ */ new Set([...scope, id])] : scope.filter((x2) => x2 !== id);
      u({ ...l, glScope: next });
    };
    const showTpls = byLevel("show");
    const tpl = l.glTpl ? getTemplate(l.glTpl) : null;
    const pv = tpl ? preview(tpl) : null;
    return h(
      "div",
      { className: "glp glp-ns" },
      h("h4", null, "Step 1 \xB7 Show information"),
      h(
        "div",
        { className: "glp-form" },
        META.map(([k, label2, type]) => h(Field, { key: k, label: label2 }, h("input", { type, value: meta[k] ?? "", onChange: (e) => setMeta(k, e.target.value), name: `glp-${k}` }))),
        h(Field, { label: "Notes", wide: true }, h("textarea", { value: meta.notes ?? "", onChange: (e) => setMeta("notes", e.target.value) }))
      ),
      h("h4", null, "Step 2 \xB7 Production scope"),
      h("p", { className: "glp-faint", style: { margin: 0 } }, "Nothing is selected by default. A show can start with no departments and add them at any time. Selecting a department creates its empty workspace; no equipment is added."),
      h(DeptPicker, { value: scope, onToggle: toggle }),
      h(
        "div",
        { className: "glp-row" },
        h("span", { className: "glp-dim" }, "Or start from a show template:"),
        h(Select, { value: l.glTpl ?? "", onChange: (v) => u({ ...l, glTpl: v || void 0, from: v ? "blank" : l.from }), options: [["", "No show template"], ...showTpls.filter((t) => t.id !== "show-blank").map((t) => [t.id, t.name + (t.user ? " (saved)" : "")])], "aria-label": "Show template" })
      ),
      pv && h(
        "div",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Template preview \xB7 ${tpl.name}`),
        h("p", { className: "glp-dim" }, tpl.description),
        h("div", { className: "glp-faint" }, `Departments: ${pv.departments.map((d) => getDept(d)?.name).join(", ") || "none"} \xB7 ${pv.systems.length} systems \xB7 ${pv.lines.length} requirement lines (supply to be determined, unconfirmed)`),
        h("ul", { className: "glp-faint", style: { margin: 0, columns: 2 } }, pv.systems.slice(0, 12).map((s, i) => h("li", { key: i }, `${getDept(s.dept)?.name}: ${s.name}`)))
      )
    );
  }
  function createLabel(l, dflt) {
    if (l.from === "copy") return "Duplicate Existing Show";
    if (l.glTpl || l.from === "template") return "Create from Template";
    if (l.from === "quote") return dflt;
    if (l.glScope?.length) return "Create Show with Selected Departments";
    return "Create Blank Show";
  }
  function afterNewShow(file, l) {
    const meta = l.glMeta ?? {};
    file.show = { ...file.show };
    for (const [k] of META) if (meta[k]) file.show[k] = meta[k];
    if (meta.notes) file.show.notes = meta.notes;
    if (!file.production) return file;
    file.production = clone(file.production);
    if (l.glScope?.length) {
      setScope(file, l.glScope);
      file.production.origin = "scope";
    }
    if (l.glTpl) {
      const t = getTemplate(l.glTpl);
      if (t) {
        applyTemplate(file, t, { makeScreen: (f, name) => makeWall(f, name) });
        file.production.origin = "template";
        file.production.templateId = t.id;
        try {
          A().recalc?.(file);
        } catch {
        }
      }
    }
    if (file.guide) file.guide = { ...file.guide, scope: { screens: isActive(file, "screens"), racks: ["engineering", "servers", "switching", "cameras"].some((d) => isActive(file, d)), cables: true, truck: true } };
    return file;
  }

  // src/production/ui/ready.js
  function useReadiness(f) {
    let d = null;
    try {
      d = A().useDerived();
    } catch {
    }
    return d?.production ?? readiness(f);
  }

  // src/production/ui/workspace.js
  var SUP2 = SUPPLY_SOURCES.map((s) => [s.id, s.name]);
  var OWNER_NAME = (id) => id === "shared" ? "Shared resources" : id === "unassigned" ? "Unassigned" : getDept(id)?.name ?? id;
  function derivedLed() {
    try {
      return A().derive(getFile())?.derived?.led ?? null;
    } catch {
      return null;
    }
  }
  function recalc(systemId) {
    const f = getFile();
    const s = f.production.systems[systemId];
    const fn = calculatorFor(s.dept);
    if (!fn) return;
    const items = fn(f, s, s.dept === "screens" ? derivedLed() : void 0);
    if (!items) return toast("Nothing to calculate yet: finish the configuration first.", true);
    const r = commit(`Recalculate ${s.name}`, (d) => applyCalculated(d, systemId, items));
    if (r.ok) {
      const x2 = r.result;
      toast(`${s.name}: ${x2.added} added, ${x2.updated} updated, ${x2.unchanged} unchanged${x2.stale ? `, ${x2.stale} kept but no longer calculated` : ""}${x2.removed ? `, ${x2.removed} removed` : ""}. Manual items untouched.`);
    }
  }
  function DeptWorkspace({ dept }) {
    const f = useFile();
    const d = getDept(dept);
    const [sel, setSel] = useState(null);
    const RA = useReadiness(f);
    if (!isActive(f, dept)) return h(Gate, { depts: [dept], tool: "production" });
    const systems = systemsOf(f, dept);
    const archived = systemsOf(f, dept, { archived: true }).filter((s) => s.archived);
    const R3 = RA.depts?.[dept];
    const rev = needsReview(f, dept);
    const revItems = (RA.review ?? []).filter((x2) => x2.dept === dept);
    const st = deptStats(f, dept);
    const loose = equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
    const cur = sel === "__dept" ? "__dept" : systems.find((s) => s.id === sel) ?? systems[0] ?? (loose.length || dept === "additional" ? "__dept" : null);
    const add = (type) => {
      const r = commit(`Add ${d.systemNoun}`, (x2) => {
        const n = systemsOf(x2, dept, { archived: true }).length + 1;
        const name = dept === "screens" ? uniqueName(x2, dept, n === 1 ? "Main LED Wall" : `LED Wall ${n}`) : dept === "cameras" ? uniqueName(x2, dept, `CAM ${n}`) : void 0;
        const s = addSystem(x2, dept, { name, type });
        if (dept === "screens" && type !== "shared") {
          s.links.ledWallId = makeWall(x2, s.name);
          try {
            A().recalc(x2);
          } catch {
          }
        }
        return s.id;
      }, dept === "screens" ? ["led", "home"] : ["home"]);
      if (r.ok) setSel(r.result);
    };
    return h(
      "div",
      { className: "glp glp-page", style: { "--glp-c": d.color } },
      h(ModalHost),
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, d.parent ? `PPU \xB7 ${d.name}` : "Department"), h("h2", null, d.name)),
        rev ? h(Pill, { tone: "warn" }, "review migrated") : h(Pill, { tone: R3?.pct === 100 ? "ok" : "warn" }, `${R3?.pct ?? 0}% ready`),
        h("span", { className: "glp-dim" }, `${st.systems} ${d.systemNoun}${st.systems === 1 ? "" : "s"} \xB7 ${st.equipment} items`),
        h("span", { className: "glp-sp" }),
        d.systemTypes.filter((t) => t.id !== "shared").length > 1 ? h(Select, { value: "", onChange: (v) => v && add(v), options: [["", `+ Add ${d.systemNoun}`], ...d.systemTypes.map((t) => [t.id, t.name])], "aria-label": `Add ${d.systemNoun}` }) : h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
        h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, "Apply template"),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(deptToTemplate(getFile(), dept));
          toast(`Saved \u201C${t.name}\u201D to your templates.`);
        } }, "Save as template"),
        h(Btn, { danger: true, onClick: () => openRemoval(dept) }, "Remove department")
      ),
      rev && h(
        "div",
        { className: "glp-note glp-row" },
        h("span", null, `${d.name} was set up from this show's existing data. Its ${revItems.length} new check${revItems.length === 1 ? "" : "s"} are listed for review below and do not change the show's readiness until you mark the department reviewed.`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, primary: true, onClick: () => commit(`Mark ${d.name} reviewed`, (x2) => markReviewed(x2, dept)) }, "Mark reviewed")
      ),
      d.notice && h("div", { className: "glp-note" }, d.notice),
      d.links.length > 0 && h("div", { className: "glp-row" }, h("span", { className: "glp-cap" }, "Design tools"), d.links.map((l) => h(Link, { key: l.label, to: href(l.tool, l.view), className: "glp-btn", "data-small": "" }, l.label))),
      dependencyList(f).filter((x2) => x2.dept === dept).map((dep) => h("div", { key: dep.key, className: "glp-panel" }, h(DependencyControl, { dep }))),
      !systems.length && !loose.length && dept !== "additional" ? h(
        Empty,
        { title: `No ${d.systemNoun}s yet` },
        h("p", { className: "glp-dim" }, `${d.name} is in the scope with an empty workspace. Add a ${d.systemNoun}, or apply a template.`),
        h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`), h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, "Apply template"))
      ) : h(
        "div",
        { className: "glp-ws" },
        h(
          "nav",
          { className: "glp-list", "aria-label": `${d.name} systems` },
          h("span", { className: "glp-cap" }, `${d.name} overview`),
          systems.map((s) => h(
            "button",
            { key: s.id, type: "button", className: "glp-li", "aria-current": cur?.id === s.id, onClick: () => setSel(s.id) },
            s.name,
            s.wallGone && h(Pill, { tone: "warn" }, "wall deleted"),
            h("small", null, equipmentForSystem(f, s.id).length)
          )),
          (loose.length > 0 || dept === "additional") && h("button", { type: "button", className: "glp-li", "aria-current": cur === "__dept", onClick: () => setSel("__dept") }, dept === "additional" ? "Standalone equipment" : "Not tied to a system", h("small", null, loose.length)),
          h("button", { type: "button", className: "glp-li", onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
          archived.length > 0 && h("div", { className: "glp-faint", style: { marginTop: 8 } }, "Archived: ", archived.map((s) => h("button", { key: s.id, type: "button", className: "glp-link", onClick: () => commit(`Restore ${s.name}`, (x2) => restoreSystem(x2, s.id)) }, `${s.name} (restore) `)))
        ),
        cur === "__dept" ? h(DeptGear, { dept }) : cur ? h(SystemDetail, { key: cur.id, sys: cur }) : null
      ),
      R3 && h("details", { className: "glp-panel", open: rev || void 0 }, h("summary", { className: "glp-cap" }, `Readiness \xB7 ${R3.done}/${R3.total}${rev ? ` \xB7 ${revItems.length} to review` : ""}`), [...R3.reqs, ...rev ? revItems : []].map((r) => h(Req, { key: r.id, r, fixTo: r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null })))
    );
  }
  function DeptGear({ dept }) {
    const f = useFile();
    const items = equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
    return h(
      "div",
      { className: "glp-panel" },
      h("h3", null, dept === "additional" ? "Standalone equipment" : `${getDept(dept).name} \xB7 not tied to a system`),
      h("p", { className: "glp-faint" }, "Department-level gear not tied to one system, plus gear other departments share with this one (counted once, shown everywhere it is used)."),
      h(GearTabs, { items, dept, systemId: null })
    );
  }
  function SystemDetail({ sys }) {
    const f = useFile();
    const d = getDept(sys.dept);
    const items = equipmentForSystem(f, sys.id);
    const calc = calculatorFor(sys.dept);
    const set2 = (label2, fn) => commit(label2, (x2) => fn(x2.production.systems[sys.id], x2));
    return h(
      "div",
      { className: "glp-panel" },
      h(
        "div",
        { className: "glp-head" },
        h(Input, { value: sys.name, onCommit: (v) => commit(`Rename to ${v}`, (x2) => {
          renameSystem(x2, sys.id, v);
          const w = x2.production.systems[sys.id].links?.ledWallId;
          if (w && x2.ledWalls[w]) x2.ledWalls[w].name = v;
        }), "aria-label": "System name", style: { fontSize: 15, fontWeight: 600, width: 260 } }),
        h(Select, { value: sys.type, onChange: (v) => set2("Change type", (s) => s.type = v), options: d.systemTypes.map((t) => [t.id, t.name]), "aria-label": "Type" }),
        sys.origin && sys.origin !== "manual" && h(Badge, { k: sys.origin === "migration" ? "migrated" : sys.origin }, sys.origin),
        h("span", { className: "glp-sp" }),
        calc && h(Btn, { onClick: () => recalc(sys.id), title: "Refresh calculated equipment from this configuration. Manual and package items are never changed." }, "Recalculate"),
        h(Btn, { onClick: () => commit(`Duplicate ${sys.name}`, (x2) => {
          const c = duplicateSystem(x2, sys.id);
          try {
            if (c.links?.ledWallId) A().recalc(x2);
          } catch {
          }
        }, sys.dept === "screens" ? ["led", "home"] : ["home"]) }, "Duplicate"),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(systemToTemplate(getFile(), sys.id));
          toast(`Saved \u201C${t.name}\u201D to your templates.`);
        } }, "Save as template"),
        h(Btn, { danger: true, onClick: () => {
          const r = commit(`Remove ${sys.name}`, (x2) => removeSystem(x2, sys.id));
          r.ok && toast(r.result === "deleted" ? `${sys.name} removed.` : `${sys.name} archived (it has records). Restore it from the list.`);
        } }, "Remove")
      ),
      h(ConfigPanel, { sys }),
      h(GearTabs, { items, dept: sys.dept, systemId: sys.id, notes: sys.notes, onNotes: (v) => set2("Edit notes", (s) => s.notes = v) }),
      h(SystemConnections, { sys })
    );
  }
  function ConfigPanel({ sys }) {
    const f = useFile();
    const S = sys.settings ?? {};
    const setS = (k, v) => commit(`Set ${k}`, (x2) => {
      const s = x2.production.systems[sys.id];
      s.settings = { ...s.settings ?? {}, [k]: v };
    });
    const num = (k, label2) => h(Field, { key: k, label: label2 }, h(Input, { type: "number", min: 0, value: S[k] ?? "", onCommit: (v) => setS(k, v === "" ? "" : Number(v)) }));
    const txt = (k, label2, src = S, setter = setS) => h(Field, { key: k, label: label2 }, h(Input, { value: src[k] ?? "", onCommit: (v) => setter(k, v) }));
    if (sys.dept === "screens") return h(ScreenConfig, { sys });
    if (sys.dept === "cameras") {
      const ch = S.chain ?? {};
      const setC = (k, v) => commit(`Set ${k}`, (x2) => {
        const s = x2.production.systems[sys.id];
        s.settings = { ...s.settings ?? {}, chain: { ...(s.settings ?? {}).chain ?? {}, [k]: v } };
      });
      return h(
        "div",
        null,
        h("div", { className: "glp-cap" }, "Camera chain"),
        h(
          "div",
          { className: "glp-form" },
          [["body", "Camera body"], ["lens", "Lens"], ["support", "Tripod / pedestal / robotic head"], ["ccu", "CCU"], ["rcp", "Remote control panel"], ["viewfinder", "Viewfinder"], ["zoom", "Zoom demand"], ["focus", "Focus demand"], ["return", "Camera return"]].map(([k, l]) => txt(k, l, ch, setC)),
          h(Field, { label: "Camera fiber run (ft)" }, h(Input, { type: "number", min: 0, value: ch.fiberFt ?? "", onCommit: (v) => setC("fiberFt", Number(v) || "") }))
        ),
        h("p", { className: "glp-faint" }, "Name each component (make/model) and press Recalculate: the chain lists one of each, plus fiber for the run. Accessories and spares are added below.")
      );
    }
    if (sys.dept === "switching") return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Switching configuration"),
      h("div", { className: "glp-form" }, txt("frame", "Switcher frame (make/model)"), txt("surfaceModel", "Control surface model"), num("surfaces", "Control surfaces"), num("multiviewers", "Multiviewer displays"), num("monitors", "Preview / program monitors"), txt("aux", "Auxiliary outputs (notes)"), txt("io", "Input / output assignments (notes)"))
    );
    if (sys.dept === "servers") return h(ServerConfig, { sys });
    if (sys.dept === "rigging") {
      const screens = isActive(f, "screens") ? systemsOf(f, "screens") : [];
      const assoc = new Set(S.screens ?? []);
      return h(
        "div",
        null,
        h("div", { className: "glp-cap" }, "Rigging plan (equipment planning only)"),
        h("div", { className: "glp-form" }, num("motors", "Motors"), txt("motorType", "Motor type"), num("channelsPerController", "Controller channels (per controller)"), txt("truss", "Truss (notes)"), h(Field, { label: "Supply" }, h(Select, { value: sys.supply ?? "company", onChange: (v) => commit("Set supply", (x2) => x2.production.systems[sys.id].supply = v), options: SUP2 }))),
        screens.length > 0 && h("div", { className: "glp-row" }, h("span", { className: "glp-cap" }, "Serves screens"), screens.map((sc) => h("label", { key: sc.id, className: "glp-row glp-dim" }, h("input", { type: "checkbox", checked: assoc.has(sc.id), onChange: (e) => setS("screens", e.target.checked ? [...assoc, sc.id] : [...assoc].filter((x2) => x2 !== sc.id)) }), sc.name))),
        h(RiggingApproval)
      );
    }
    return h(RackAssign, { sys });
  }
  function RiggingApproval() {
    const f = useFile();
    const ap = f.production.departments.rigging?.settings?.approval ?? {};
    const set2 = (k, v) => commit("Rigging approval reference", (x2) => {
      const st = x2.production.departments.rigging;
      st.settings = { ...st.settings ?? {}, approval: { ...st.settings?.approval ?? {}, [k]: v } };
    });
    return h(
      "div",
      { className: "glp-panel" },
      h("div", { className: "glp-cap" }, "Qualified approval (recorded, not calculated)"),
      h("div", { className: "glp-form" }, h(Field, { label: "Approval / calc reference" }, h(Input, { value: ap.ref ?? "", onCommit: (v) => set2("ref", v) })), h(Field, { label: "Approved by (rigger / engineer)" }, h(Input, { value: ap.by ?? "", onCommit: (v) => set2("by", v) })), h(Field, { label: "Date" }, h(Input, { type: "date", value: ap.date ?? "", onCommit: (v) => set2("date", v) })))
    );
  }
  function ScreenConfig({ sys }) {
    const f = useFile();
    const wid = sys.links?.ledWallId;
    const w = wid ? f.ledWalls[wid] : null;
    if (sys.type === "shared" || !wid) return h("p", { className: "glp-faint" }, "Shared screen equipment: processing, spares and support gear used by several screens. Design data lives with each screen.");
    if (!w) return h("div", { className: "glp-note" }, "The LED wall this screen pointed to was deleted in the LED tools. Its equipment is kept here.");
    const tile = f.gearProfiles?.[w.tileProfileId];
    const px = tile?.px ? `${w.cols * tile.px[0]} \xD7 ${w.rows * tile.px[1]} px` : "choose a tile";
    const mm = tile?.mm ? `${(w.cols * tile.mm[0] / 1e3).toFixed(2)} \xD7 ${(w.rows * tile.mm[1] / 1e3).toFixed(2)} m` : null;
    const dep = dependencyList(f).find((x2) => x2.key === "screens:rigging");
    const L = (label2, view) => h(Btn, { key: view, small: true, onClick: () => openScreenTool(wid, view) }, label2);
    return h(
      "div",
      null,
      h(
        "div",
        { className: "glp-row" },
        h(Pill, null, tile?.name ?? "No tile model yet"),
        h(Pill, null, `${w.cols} \xD7 ${w.rows} cabinets`),
        h(Pill, null, px),
        mm && h(Pill, null, mm),
        h(Pill, null, w.rigging === "flown" ? "Flown" : "Ground supported"),
        h(Pill, null, `${w.data?.xdCount ?? 0} XD \xB7 ${w.data?.mode ?? "auto"} data`),
        h(Pill, null, `${w.power?.breakouts?.length ?? 0} power breakouts`)
      ),
      h("div", { className: "glp-row", style: { marginTop: 8 } }, h("span", { className: "glp-cap" }, "Open in"), L("Design", "wall"), L("Processing", "led-processing"), L("Data mapping", "data-plan"), L("Power", "power-plan"), L("Cable & support gear", "cable-support-gear"), L("Rigging / ground support", "ground-support")),
      dep && dep.status === "outstanding" && h("p", { className: "glp-faint" }, "Rigging for this screen is outstanding: add a Rigging department, or record who supplies it (above).")
    );
  }
  function ServerConfig({ sys }) {
    const f = useFile();
    const S = sys.settings ?? {};
    const outs = sys.outputs ?? [];
    const setS = (k, v) => commit(`Set ${k}`, (x2) => {
      const s = x2.production.systems[sys.id];
      s.settings = { ...s.settings ?? {}, [k]: v };
    });
    const setOuts = (fn) => commit("Edit outputs", (x2) => {
      const s = x2.production.systems[sys.id];
      s.outputs = fn([...s.outputs ?? []]);
    });
    const dests = [["", "Destination\u2026"], ...systemsOf(f, "screens").map((s) => [`screens:${s.id}`, `Screen \xB7 ${s.name}`]), ...systemsOf(f, "switching").map((s) => [`switching:${s.id}`, `Switcher \xB7 ${s.name}`]), ...systemsOf(f, "engineering").map((s) => [`engineering:${s.id}`, `Router \xB7 ${s.name}`]), ["external:", "External destination"]];
    return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Server system"),
      h(
        "div",
        { className: "glp-form" },
        h(Field, { label: "Server make / model" }, h(Input, { value: S.model ?? "", onCommit: (v) => setS("model", v) })),
        h(Field, { label: "Primary servers" }, h(Input, { type: "number", min: 0, value: S.primary ?? "", onCommit: (v) => setS("primary", Number(v) || 0) })),
        h(Field, { label: "Backup" }, h("label", { className: "glp-row" }, h("input", { type: "checkbox", checked: !!S.backup, onChange: (e) => setS("backup", e.target.checked) }), "Mirror each primary")),
        h(Field, { label: "Software / licence" }, h(Input, { value: S.software ?? "", onCommit: (v) => setS("software", v) })),
        h(Field, { label: "Output resolution" }, h(Input, { value: S.resolution ?? "", placeholder: "3840\xD72160", onCommit: (v) => setS("resolution", v) })),
        h(Field, { label: "Frame rate" }, h(Input, { value: S.frameRate ?? "", placeholder: "59.94", onCommit: (v) => setS("frameRate", v) }))
      ),
      h("div", { className: "glp-cap", style: { marginTop: 10 } }, "Outputs"),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Output", "Signal", "Destination", "Adapter", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, outs.map((o, i) => h(
          "tr",
          { key: o.id ?? i },
          h("td", null, h(Input, { value: o.name, onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], name: v }, a)) })),
          h("td", null, h(Input, { value: o.signal ?? "", placeholder: "12G-SDI", onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], signal: v }, a)) })),
          h("td", null, o.dest?.kind === "external" ? h(Input, { value: o.dest.name ?? "", placeholder: "External destination", onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], dest: { kind: "external", name: v } }, a)) }) : h(Select, { value: o.dest ? `${o.dest.kind}:${o.dest.systemId ?? ""}` : "", onChange: (v) => setOuts((a) => {
            const [kind, systemId] = v.split(":");
            a[i] = { ...a[i], dest: kind ? { kind, systemId: systemId || null } : null };
            return a;
          }), options: dests })),
          h("td", null, h("input", { type: "checkbox", checked: !!o.adapter, onChange: (e) => setOuts((a) => (a[i] = { ...a[i], adapter: e.target.checked }, a)), "aria-label": "Needs adapter" })),
          h("td", null, h(Btn, { small: true, onClick: () => setOuts((a) => a.filter((_, j) => j !== i)) }, "Remove"))
        )))
      ),
      h(Btn, { small: true, onClick: () => setOuts((a) => [...a, { id: uid(), name: `Output ${a.length + 1}`, dest: null }]) }, "+ Add output"),
      h(RackAssign, { sys })
    );
  }
  function RackAssign({ sys }) {
    const f = useFile();
    const racks = Object.values(f.racks ?? {});
    if (!racks.length) return h("p", { className: "glp-faint" }, "Racks are shared resources: build one in Racks and assign it here. No other department is needed.");
    const asg = f.production.rackAssignments ?? {};
    return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Racks"),
      h("div", { className: "glp-row" }, racks.map((r) => {
        const a = asg[r.id];
        const mine = a?.dept === sys.dept && (a.systemId === sys.id || !a.systemId);
        return h("label", { key: r.id, className: "glp-row glp-dim" }, h("input", { type: "checkbox", checked: !!mine, onChange: (e) => commit(`Assign ${r.name}`, (x2) => e.target.checked ? assignRack(x2, r.id, sys.dept, sys.id) : assignRack(x2, r.id, "shared")) }), r.name, a && !mine ? h("span", { className: "glp-faint" }, ` (${OWNER_NAME(a.dept)})`) : null);
      })),
      h(Link, { to: href("racks", "builder"), className: "glp-link" }, "Open rack builder \u2192")
    );
  }
  function GearTabs({ items, dept, systemId, notes, onNotes }) {
    const [tab, setTab] = useState("primary");
    const tabs = [...SUPPORT_ROLES, { id: "notes", name: "Equipment Notes" }];
    const rows = items.filter((e) => (e.role ?? "primary") === tab);
    return h(
      "div",
      null,
      h("div", { className: "glp-tabs", role: "tablist" }, tabs.map((t) => h("button", { key: t.id, type: "button", role: "tab", className: "glp-tab", "aria-selected": tab === t.id, onClick: () => setTab(t.id) }, t.name, t.id !== "notes" ? ` \xB7 ${items.filter((e) => (e.role ?? "primary") === t.id).length}` : ""))),
      tab === "notes" ? onNotes ? h("textarea", { defaultValue: notes ?? "", onBlur: (e) => onNotes(e.target.value), "aria-label": "Equipment notes", style: { marginTop: 8 } }) : h("p", { className: "glp-faint" }, "Notes live on each system.") : F2(h(GearTable, { rows, dept }), h(AddItem, { dept, systemId, role: tab }))
    );
  }
  function GearTable({ rows, dept, showOwner }) {
    const f = useFile();
    if (!rows.length) return h("p", { className: "glp-faint", style: { margin: "10px 0" } }, "Nothing here yet.");
    const act2 = (label2, fn) => commit(label2, fn);
    const sysName = (id) => f.production.systems[id]?.name ?? "";
    return h(
      "table",
      { className: "glp-table" },
      h("thead", null, h("tr", null, ["Item", showOwner ? "Owner" : null, "Qty", "Supply", "Status", "Origin", ""].filter((x2) => x2 !== null).map((x2, i) => h("th", { key: i, className: x2 === "Qty" ? "glp-num" : void 0 }, x2)))),
      h("tbody", null, rows.map((e) => {
        const foreign = dept && e.ownerDept !== dept;
        return h(
          "tr",
          { key: e.id, "data-muted": e.calcStale || void 0 },
          h("td", null, h("div", null, e.name), h(
            "div",
            { className: "glp-faint" },
            [e.manufacturer, e.model, e.category].filter(Boolean).join(" \xB7 "),
            foreign ? h(Badge, { k: "shared" }, ` from ${OWNER_NAME(e.ownerDept)}`) : (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).length ? h(Badge, { k: "shared" }, `shared \xB7 ${(e.associated ?? []).map((a) => OWNER_NAME(a.dept)).join(", ")}`) : null,
            e.calcStale ? " \xB7 no longer calculated" : "",
            e.legacyGone ? " \xB7 removed in the design tools" : ""
          )),
          showOwner && h("td", { className: "glp-faint" }, OWNER_NAME(e.ownerDept), e.ownerSystem ? ` / ${sysName(e.ownerSystem)}` : ""),
          h(
            "td",
            { className: "glp-num" },
            foreign ? qtyOf(e) : h(Input, { type: "number", min: 0, value: qtyOf(e), onCommit: (v) => act2(`Quantity of ${e.name}`, (x2) => updateEquipment(x2, e.id, { qty: v })), "aria-label": `Quantity of ${e.name}` }),
            e.calcKey && h("div", { className: "glp-faint", title: "Calculated requirement" }, e.override ? h("span", { className: e.override.calcChanged ? "glp-warn" : void 0 }, `calc ${e.calcQty}${e.override.calcChanged ? " (changed)" : ""} \xB7 `, h("button", { type: "button", className: "glp-link", onClick: () => act2("Use calculated quantity", (x2) => setOverride(x2, e.id, null)) }, "reset")) : "calculated")
          ),
          h("td", null, foreign ? h("span", { className: "glp-faint" }, SUPPLY_SOURCES.find((s) => s.id === e.supply)?.name) : h(Select, { value: e.supply, onChange: (v) => act2(`Supply of ${e.name}`, (x2) => updateEquipment(x2, e.id, { supply: v })), options: SUP2, "aria-label": "Supply source" })),
          h("td", null, h(Select, { value: e.status, onChange: (v) => act2(`Mark ${e.name} ${v}`, (x2) => updateEquipment(x2, e.id, { status: v })), options: [["unconfirmed", "Unconfirmed"], ["confirmed", "Confirmed"]], "aria-label": "Confirmation" })),
          h("td", null, h(Badge, { k: e.origin }, ORIGINS[e.origin] ?? e.origin)),
          h(
            "td",
            { style: { whiteSpace: "nowrap" } },
            !foreign && h(Btn, { small: true, onClick: () => openModal({ component: ShareModal, props: { id: e.id } }) }, "Share"),
            foreign ? h(Btn, { small: true, onClick: () => act2(`Stop using ${e.name} in ${OWNER_NAME(dept)}`, (x2) => unshareEquipment(x2, e.id, dept)) }, "Unlink") : h(Btn, { small: true, danger: true, onClick: () => {
              const r = act2(`Remove ${e.name}`, (x2) => removeEquipment(x2, e.id));
              r.ok && r.result === "marked-removed" && toast(`${e.name} is confirmed, linked or cased, so it was marked removed and kept for the record.`);
            } }, "\xD7")
          )
        );
      }))
    );
  }
  function ShareModal({ id }) {
    const f = useFile();
    const e = f.production.equipment[id];
    const opts = activeDepts(f).filter((d) => d !== e.ownerDept).flatMap((d) => [[`${d}:`, `${getDept(d).name} (department)`], ...systemsOf(f, d).map((s) => [`${d}:${s.id}`, `${getDept(d).name} \xB7 ${s.name}`])]);
    const [v, setV] = useState(opts[0]?.[0] ?? "");
    return h(
      Modal,
      {
        title: `Share ${e.name}`,
        footer: F2(
          h(Btn, { primary: true, disabled: !v, onClick: () => {
            const [d, s] = v.split(":");
            commit(`Share ${e.name} with ${getDept(d).name}`, (x2) => shareEquipment(x2, id, d, s || null));
            closeModal();
          } }, "Share (same record, counted once)"),
          h(Btn, { onClick: () => {
            commit(`Move ${e.name} to shared resources`, (x2) => moveToShared(x2, id));
            closeModal();
          } }, "Move to Shared resources"),
          h(Btn, { onClick: closeModal }, "Cancel")
        )
      },
      h("p", { className: "glp-dim" }, "Sharing adds a reference: the item shows in both workspaces and is counted once in the equipment summary. To plan a second physical unit, add a separate item instead."),
      opts.length ? h(Select, { value: v, onChange: setV, options: opts }) : h("p", { className: "glp-faint" }, "No other department is in scope.")
    );
  }
  function AddItem({ dept, systemId, role }) {
    const [v, setV] = useState({ name: "", qty: 1, category: "", supply: "company" });
    const add = () => {
      if (!v.name.trim()) return;
      const r = commit(`Add ${v.name}`, (x2) => addEquipment(x2, { ...v, role, ownerDept: dept, ownerSystem: systemId }));
      if (r.ok) setV({ ...v, name: "", qty: 1 });
    };
    return h(
      "div",
      { className: "glp-row", style: { marginTop: 8 } },
      h("input", { placeholder: `Add ${SUPPORT_ROLES.find((r) => r.id === role)?.name.toLowerCase() ?? "item"}\u2026`, value: v.name, onChange: (e) => setV({ ...v, name: e.target.value }), onKeyDown: (e) => e.key === "Enter" && add(), style: { flex: "1 1 220px" }, "aria-label": "Item name" }),
      h("input", { type: "number", min: 0, value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }), "aria-label": "Quantity" }),
      h("input", { placeholder: "Category", value: v.category, onChange: (e) => setV({ ...v, category: e.target.value }), style: { width: 140 }, "aria-label": "Category" }),
      h(Select, { value: v.supply, onChange: (s) => setV({ ...v, supply: s }), options: SUP2, "aria-label": "Supply" }),
      h(Btn, { onClick: add, disabled: !v.name.trim() }, "+ Add"),
      h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept, systemId, level: "equipment" } }) }, "Package / kit\u2026")
    );
  }
  function SystemConnections({ sys }) {
    const f = useFile();
    const list = connectionsFor(f, sys.dept, sys.id);
    const [open, setOpen] = useState(false);
    const ep = (x2) => x2.external ? `External \xB7 ${x2.external}` : `${getDept(x2.dept)?.name ?? x2.dept} \xB7 ${f.production.systems[x2.systemId]?.name ?? "department"}${x2.label ? ` \xB7 ${x2.label}` : ""}`;
    return h(
      "div",
      null,
      h("div", { className: "glp-row", style: { marginTop: 8 } }, h("span", { className: "glp-cap" }, `Connections \xB7 ${list.length}`), h(Btn, { small: true, onClick: () => setOpen(!open) }, open ? "Close" : "+ Connect")),
      list.length > 0 && h("table", { className: "glp-table" }, h("tbody", null, list.map((c) => h(
        "tr",
        { key: c.id },
        h("td", null, ep(c.from)),
        h("td", null, "\u2192"),
        h("td", null, ep(c.to)),
        h("td", { className: "glp-faint" }, [c.type, c.length ? `${c.length} ft` : "", c.qty > 1 ? `\xD7${c.qty}` : ""].filter(Boolean).join(" \xB7 ")),
        h("td", null, isCrossDept(c) && h(Badge, { k: "shared" }, "cross-department")),
        h("td", null, h(Btn, { small: true, onClick: () => commit("Remove connection", (x2) => removeConnection(x2, c.id)) }, "\xD7"))
      )))),
      open && h(ConnectForm, { sys, done: () => setOpen(false) })
    );
  }
  function ConnectForm({ sys, done }) {
    const f = useFile();
    const targets = [...activeDepts(f).flatMap((d) => systemsOf(f, d).filter((s) => s.id !== sys.id).map((s) => [`${d}:${s.id}`, `${getDept(d).name} \xB7 ${s.name}`])), ["external:", "External endpoint\u2026"]];
    const [v, setV] = useState({ to: targets[0]?.[0] ?? "external:", ext: "", from: "", toLabel: "", type: "SDI", length: "", qty: 1 });
    const save4 = () => {
      const [d, s] = v.to.split(":");
      const to = d === "external" ? { external: v.ext || "External", label: v.toLabel } : { dept: d, systemId: s, label: v.toLabel };
      const r = commit("Add connection", (x2) => addConnection(x2, { from: { dept: sys.dept, systemId: sys.id, label: v.from }, to, type: v.type, length: Number(v.length) || null, qty: Number(v.qty) || 1 }));
      r.ok && done();
    };
    return h(
      "div",
      { className: "glp-form" },
      h(Field, { label: "From (port / label)" }, h("input", { value: v.from, onChange: (e) => setV({ ...v, from: e.target.value }) })),
      h(Field, { label: "To" }, h(Select, { value: v.to, onChange: (x2) => setV({ ...v, to: x2 }), options: targets })),
      v.to === "external:" && h(Field, { label: "External endpoint" }, h("input", { value: v.ext, placeholder: "Venue router, broadcast truck\u2026", onChange: (e) => setV({ ...v, ext: e.target.value }) })),
      h(Field, { label: "To (port / label)" }, h("input", { value: v.toLabel, onChange: (e) => setV({ ...v, toLabel: e.target.value }) })),
      h(Field, { label: "Type" }, h("input", { value: v.type, onChange: (e) => setV({ ...v, type: e.target.value }) })),
      h(Field, { label: "Length (ft)" }, h("input", { type: "number", value: v.length, onChange: (e) => setV({ ...v, length: e.target.value }) })),
      h(Field, { label: "Quantity" }, h("input", { type: "number", value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }) })),
      h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: save4 }, "Save connection"))
    );
  }
  function TemplateApplyModal({ dept = null, systemId = null, level = null }) {
    const f = useFile();
    const list = allTemplates().filter((t2) => (level ? t2.level === level : t2.level !== "show") && (!t2.dept || !dept || t2.dept === dept));
    const [id, setId] = useState(list[0]?.id ?? "");
    const t = getTemplate(id);
    const pv = t ? preview(t) : null;
    const missing = (pv?.departments ?? []).filter((d) => !isActive(f, d));
    const apply = () => {
      const r = commit(`Apply template ${t.name}`, (x2) => {
        const res = applyTemplate(x2, t, { dept: dept ?? t.dept, systemId, makeScreen: (ff, name) => makeWall(ff, name), addDept: missing.length > 0 });
        if (res.systems.some((s) => s.links?.ledWallId)) try {
          A().recalc(x2);
        } catch {
        }
        return res;
      });
      if (r.ok) {
        closeModal();
        toast(`${t.name}: ${r.result.systems.length} systems, ${r.result.equipment.length} items added as new records.`);
      }
    };
    return h(
      Modal,
      {
        title: "Apply a template",
        footer: F2(h(Btn, { primary: true, disabled: !t, onClick: apply }, missing.length ? `Add ${missing.map((d) => getDept(d).name).join(", ")} and apply` : "Apply"), h(Btn, { onClick: closeModal }, "Cancel"))
      },
      h(Select, { value: id, onChange: setId, options: list.map((x2) => [x2.id, `${x2.name} \xB7 ${x2.level}${x2.user ? " \xB7 saved" : ""}`]) }),
      pv && h(
        "div",
        null,
        h("p", { className: "glp-dim" }, t.description),
        missing.length > 0 && h("div", { className: "glp-note" }, `This template uses ${missing.map((d) => getDept(d).name).join(", ")}, which ${missing.length > 1 ? "are" : "is"} not in the scope. Applying it will add ${missing.length > 1 ? "them" : "it"}.`),
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Department", "System", "Item", "Qty"].map((x2) => h("th", { key: x2 }, x2)))),
          h("tbody", null, pv.lines.map((l, i) => h("tr", { key: i }, h("td", null, getDept(l.dept ?? dept)?.name ?? "\u2014"), h("td", null, l.system ?? "\u2014"), h("td", null, l.name, l.calculated ? " (calculated)" : ""), h("td", { className: "glp-num" }, l.qty))))
        ),
        h("p", { className: "glp-faint" }, "Every line becomes a new, independent record (supply to be determined, unconfirmed). Editing them never changes the template.")
      )
    );
  }

  // src/production/ui/eng/common.js
  function useQuery() {
    let loc = null;
    try {
      loc = A().useLocation();
    } catch {
    }
    const s = loc?.search ?? (location.hash.split("?")[1] ? "?" + location.hash.split("?")[1] : "");
    return new URLSearchParams(s);
  }
  var q = (slug, params = {}) => prodHref(slug) + (Object.keys(params).length ? "?" + new URLSearchParams(params).toString() : "");
  function hrefFor(file, links = {}) {
    if (links.prod) return prodHref(links.prod);
    if (links.tool) return "#" + A().Ku(links.tool, links.view ?? "");
    if (links.panel) return q("patch", { p: links.panel });
    if (links.port) {
      const pt = file.ports?.[links.port];
      const d = pt ? file.devices?.[pt.deviceId] : null;
      if (d?.rack?.rackId) return q("rack", { r: d.rack.rackId, tab: cablephys_exports.jackSide(file, pt), p: pt.id });
    }
    if (links.cable) {
      const c = file.cables?.[links.cable];
      if (c) {
        const k = model_exports2.cableKind(file, c);
        return k.kind === "internal" ? q("rack", { r: k.rackId, tab: "wiring", c: c.id }) : q("cabling", { c: c.id });
      }
    }
    if (links.device) {
      const d = file.devices?.[links.device];
      if (d?.rack?.rackId) return q("rack", { r: d.rack.rackId, d: d.id });
      return q("equipment-eng", { d: links.device });
    }
    if (links.rack) return q("rack", { r: links.rack });
    if (links.case) return q("looms", { tab: "cases" });
    if (links.equipment) return prodHref("equipment");
    return null;
  }
  var SevPill = ({ s }) => h("span", { className: "glp-pill", "data-tone": { critical: "bad", blocking: "bad", warning: "warn", info: "info", unverified: "warn" }[s] }, validate_exports.SEV_NAME[s]);
  var vCache = /* @__PURE__ */ new WeakMap();
  function findingsOf(file) {
    if (!vCache.has(file)) vCache.set(file, validate_exports.validate(file));
    return vCache.get(file);
  }
  function useFindings() {
    const f = useFile();
    return useMemo(() => findingsOf(f), [f]);
  }
  function planReadiness() {
    try {
      return A().derive(getFile())?.planReadiness ?? null;
    } catch {
      return null;
    }
  }
  function SignalTag({ id }) {
    const s = ports_exports.SIGNAL_BY_ID[id] ?? ports_exports.SIGNAL_BY_ID.UNASSIGNED;
    return h("span", { className: "gle-sig", style: { "--sig": s.color } }, h("svg", { width: 18, height: 6, "aria-hidden": "true" }, h("line", { x1: 0, y1: 3, x2: 18, y2: 3, stroke: s.color, strokeWidth: 2.5, strokeDasharray: s.dash || void 0 })), s.name);
  }
  var fmtLen = (ft) => ft == null ? "\u2014" : `${model_exports2.ftToM(ft)} m \xB7 ${Math.round(ft * 10) / 10} ft`;
  function whoAmI() {
    try {
      return localStorage.getItem("genlock.eng.me") || "";
    } catch {
      return "";
    }
  }
  function setMe(name) {
    try {
      localStorage.setItem("genlock.eng.me", name);
    } catch {
    }
  }
  async function openDemoShow() {
    const api2 = A();
    let full = true;
    try {
      full = localStorage.getItem("genlock.eng.demo") !== "base";
    } catch {
    }
    if (!api2.createShow) {
      alert("This build of GENLOCK cannot create shows from here.");
      return;
    }
    const id = await api2.createShow({ name: "DEMO \xB7 Engineering sample", venue: "Demo venue", city: "", date: "" }, (f) => {
      demo_exports.buildDemo(f, { full });
      f.engineering.demo = true;
    }, "Open engineering demo show");
    if (full) {
      try {
        const todo = (api2.venueTodo?.() ?? []).filter((t) => /rack/i.test(t.kind ?? t.key ?? ""));
        if (todo.length) api2.venuePlace(todo);
        api2.truckImport?.();
        api2.repackTruck?.("heavy", false);
      } catch (e) {
        console.warn("demo venue/truck step", e);
      }
    }
    location.hash = q("rack");
    return id;
  }
  var DemoButton = () => h("button", { className: "glp-btn", type: "button", title: "Creates a separate demo show. Your current show is saved first and is not changed.", onClick: () => openDemoShow() }, "Open demo show");
  function loadJson(key2, dflt) {
    try {
      return JSON.parse(localStorage.getItem(key2) || "null") ?? dflt;
    } catch {
      return dflt;
    }
  }
  function saveJson(key2, v) {
    try {
      localStorage.setItem(key2, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  }

  // src/production/ui/eng/pm.js
  function HeaderReady() {
    const f = useFile();
    const d = useMemo(() => {
      try {
        const F0 = findingsOf(f);
        const n = (sev) => F0.filter((x2) => x2.severity === sev).length;
        const hard = n("critical") + n("blocking");
        return { hard, warn: n("warning"), unv: n("unverified"), objs: Object.keys(f.cables ?? {}).length + Object.keys(f.devices ?? {}).length };
      } catch (e) {
        console.error("GENLOCK readiness header", e);
        return null;
      }
    }, [f]);
    const add = h("a", { href: A().Ku ? "#" + A().Ku("production", "add").replace(/^#/, "") : "#/", className: "gle-hdr gle-hdr-add", onClick: (e) => e.stopPropagation(), title: "Add equipment: library, venue, packages, another show, import" }, "+ Add");
    if (!d || !d.objs) return add;
    const txt = d.hard ? `Eng \xB7 ${d.hard} blocking` : d.warn ? `Eng \xB7 ${d.warn} warnings` : d.unv ? `Eng \xB7 ${d.unv} unverified` : "Eng \xB7 clear";
    return F2(add, h("a", {
      href: "#" + A().Ku("production", "validation").replace(/^#/, ""),
      className: "gle-hdr",
      onClick: (e) => e.stopPropagation(),
      "data-bad": d.hard ? "1" : void 0,
      "data-warn": !d.hard && (d.unv || d.warn) ? "1" : void 0,
      title: `Engineering validation: ${d.hard} critical/blocking, ${d.warn} warnings, ${d.unv} unverified. "Plan %" counts the plan checklist only. Open Validation for the list.`
    }, txt));
  }
  function ReadinessGrid({ compact = false }) {
    const f = useFile();
    const F0 = useFindings();
    const cats = useMemo(() => eng_exports.ready.categories(f, { findings: F0, planReadiness: planReadiness() }), [f, F0]);
    const [open, setOpen] = useState(null);
    return h(
      "div",
      { className: "gle-ready" },
      cats.map((c) => h(
        "div",
        { key: c.id, className: "gle-rcard", "data-open": open === c.id || void 0 },
        h(
          "div",
          { className: "glp-row" },
          h("b", null, c.name),
          h("span", { className: "glp-sp" }),
          c.na ? h(Pill, { tone: "info", title: "Nothing to measure yet" }, "n/a") : h(Pill, { tone: c.pct === 100 ? "ok" : c.pct >= 50 ? "warn" : "bad" }, `${c.pct}%`)
        ),
        h(Meter, { pct: c.na ? 0 : c.pct }),
        h("div", { className: "glp-faint" }, c.na ? c.note ?? "Nothing recorded yet" : `${c.done} of ${c.total}${c.note ? ` \xB7 ${c.note}` : ""}`),
        !compact && h(
          "div",
          { className: "glp-row" },
          c.blockerCount > 0 && h(Btn, { small: true, onClick: () => setOpen(open === c.id ? null : c.id), "aria-expanded": open === c.id }, `${c.blockerCount} holding it back`),
          c.link && h(Link, { to: hrefFor(f, c.link), className: "glp-link" }, "Open \u2192")
        ),
        open === c.id && h("ul", { className: "gle-blockers" }, c.blockers.map((b, i) => {
          const to = hrefFor(f, b.links);
          return h("li", { key: i }, b.severity && h(SevPill, { s: b.severity }), " ", to ? h(Link, { to, className: "glp-link" }, b.text) : b.text);
        }), c.blockerCount > c.blockers.length && h("li", { className: "glp-faint" }, `\u2026and ${c.blockerCount - c.blockers.length} more`))
      ))
    );
  }
  function PMView() {
    const f = useFile();
    const F0 = useFindings();
    const me = whoAmI();
    const hard = F0.filter((x2) => x2.severity === "critical" || x2.severity === "blocking");
    const field = (f.engineering?.fieldChanges ?? []).filter((r) => r.status === "open");
    const reqs = (f.requests ?? []).filter((r) => r.status === "open");
    const issues = (f.issues ?? []).filter((i) => i.status !== "resolved");
    const last = eng_exports.revisions.latest(f);
    const pub = f.binder?.published;
    const decideField = (id, decision) => {
      const r = commit(`${decision === "accepted" ? "Accept" : "Reject"} field report`, (x2) => eng_exports.wiring.resolveField(x2, id, { decision, by: me }), ["home", "signal", "binder"]);
      r.ok && toast(decision === "accepted" ? "Accepted. Make the change in engineering, then issue a new revision." : "Rejected. The issued revision stands.");
    };
    const decideReq = (id, ok) => {
      try {
        A().store.getState().decideRequest(id, me || "PM", ok);
      } catch (e) {
        toast(e.message, true);
      }
    };
    const resolveIssue = (id) => commit("Resolve issue", (x2) => {
      const i = x2.issues.find((y) => y.id === id);
      if (i) {
        i.status = "resolved";
        i.resolved = `Resolved by ${me || "PM"} ${(/* @__PURE__ */ new Date()).toLocaleString()}`;
      }
    }, ["home", "binder"]);
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "PM workspace"), h("h2", null, f.show?.name || "Untitled show")),
        h("span", { className: "glp-dim" }, [f.show?.venueName, f.show?.city, f.show?.showDates || f.show?.showDate].filter(Boolean).join(" \xB7 ")),
        h("span", { className: "glp-sp" }),
        h(Pill, { tone: last ? "ok" : "warn", title: "Latest issued engineering revision" }, last ? `Eng rev ${last.no}` : "No eng revision"),
        h(Pill, { tone: pub ? "ok" : "warn", title: "Show binder release" }, pub ? `Binder ${pub.version}` : "Binder not published")
      ),
      h(
        "div",
        { className: "glp-row" },
        h("label", { className: "glp-faint" }, "You are ", h("input", { defaultValue: me, placeholder: "your name", onBlur: (e) => setMe(e.target.value.trim()), style: { width: 140 } }), " (recorded on decisions and verification)"),
        h("span", { className: "glp-sp" }),
        h(LinkBtn, { to: prodHref("validation") }, `Validation (${hard.length} blocking)`),
        h(LinkBtn, { to: prodHref("revisions") }, "Revisions"),
        h(LinkBtn, { to: prodHref("crew") }, "Crew patch"),
        h("a", { className: "glp-btn", href: "#/crew" }, "Crew View"),
        h(DemoButton)
      ),
      h("h3", { className: "gle-h" }, "Readiness"),
      h(ReadinessGrid),
      h(
        "div",
        { className: "gle-cols" },
        h(
          "section",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, `Blocking findings (${hard.length})`),
          hard.length ? h("ul", { className: "gle-list" }, hard.slice(0, 12).map((x2) => h("li", { key: x2.id }, h(SevPill, { s: x2.severity }), " ", h(Link, { to: hrefFor(f, x2.links) ?? prodHref("validation"), className: "glp-link" }, x2.title), h("div", { className: "glp-faint" }, x2.fix)))) : h("p", { className: "glp-dim" }, "Nothing critical or blocking."),
          hard.length > 12 && h(Link, { to: prodHref("validation"), className: "glp-link" }, `All ${hard.length} \u2192`)
        ),
        h(
          "section",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, `Field reports awaiting engineering (${field.length})`),
          field.length ? h("ul", { className: "gle-list" }, field.map((r) => h(
            "li",
            { key: r.id },
            h("b", null, r.type),
            " ",
            r.cableId && f.cables[r.cableId] ? h(Link, { to: hrefFor(f, { cable: r.cableId }), className: "glp-link" }, f.cables[r.cableId].cable_tag) : null,
            h("div", { className: "glp-faint" }, `${r.note || "No note"} \xB7 ${r.by || "crew"} \xB7 ${new Date(r.at).toLocaleString()} \xB7 against rev ${r.revisionNo}`),
            h("div", { className: "glp-row" }, h(Btn, { small: true, primary: true, onClick: () => decideField(r.id, "accepted") }, "Accept"), h(Btn, { small: true, onClick: () => decideField(r.id, "rejected") }, "Reject"))
          ))) : h("p", { className: "glp-dim" }, "No open field reports.")
        ),
        h(
          "section",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, `Routing requests (${reqs.length})`),
          reqs.length ? h("ul", { className: "gle-list" }, reqs.map((r) => h("li", { key: r.id }, `${eng_exports.model.portName(f, r.inPortId)} \u2192 ${eng_exports.model.portName(f, r.outPortId)}`, h("div", { className: "glp-faint" }, `${r.from ?? ""} ${r.reason ?? ""}`), h("div", { className: "glp-row" }, h(Btn, { small: true, primary: true, onClick: () => decideReq(r.id, true) }, "Approve"), h(Btn, { small: true, onClick: () => decideReq(r.id, false) }, "Decline"))))) : h("p", { className: "glp-dim" }, "No open requests.")
        ),
        h(
          "section",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, `Open issues (${issues.length})`),
          issues.length ? h("ul", { className: "gle-list" }, issues.map((i) => h("li", { key: i.id }, h(Pill, { tone: i.severity === "critical" || i.severity === "high" ? "bad" : "info" }, i.severity ?? "info"), " ", h("b", null, i.title), h("div", { className: "glp-faint" }, (i.detail ?? "").slice(0, 220)), h(Btn, { small: true, onClick: () => resolveIssue(i.id) }, "Mark resolved")))) : h("p", { className: "glp-dim" }, "No open issues.")
        )
      ),
      h("p", { className: "glp-faint" }, LABEL)
    );
  }
  function ValidationView() {
    const f = useFile();
    const F0 = useFindings();
    const [sev, setSev] = useState("");
    const [text, setText] = useState("");
    const counts3 = eng_exports.validate.counts(F0);
    const shown = F0.filter((x2) => (!sev || x2.severity === sev) && (!text || `${x2.title} ${x2.detail}`.toLowerCase().includes(text.toLowerCase())));
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Engineering validation"), h("h2", null, `${F0.length} findings`)),
        h("span", { className: "glp-sp" }),
        eng_exports.validate.SEVERITIES.map((s) => h(Btn, { key: s, small: true, "data-primary": sev === s || void 0, onClick: () => setSev(sev === s ? "" : s) }, `${eng_exports.validate.SEV_NAME[s]} ${counts3[s]}`))
      ),
      h("input", { placeholder: "Filter findings", value: text, onChange: (e) => setText(e.target.value), className: "gle-search" }),
      shown.length ? h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Severity", "Finding", "Why", "Recommended action", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, shown.slice(0, 400).map((x2) => h(
          "tr",
          { key: x2.id },
          h("td", null, h(SevPill, { s: x2.severity })),
          h("td", null, x2.title),
          h("td", { className: "glp-dim" }, x2.detail),
          h("td", null, x2.fix),
          h("td", null, hrefFor(f, x2.links) && h(Link, { to: hrefFor(f, x2.links), className: "glp-link" }, "Open editor \u2192"))
        )))
      ) : h(Empty, { title: F0.length ? "No findings match." : "No findings." }, h("p", { className: "glp-dim" }, "Validation runs on every change.")),
      shown.length > 400 && h("p", { className: "glp-faint" }, `Showing 400 of ${shown.length}.`)
    );
  }
  function RevisionsView() {
    const f = useFile();
    const revs = f.engineering?.revisions ?? [];
    const [label2, setLabel] = useState("");
    const [kind, setKind] = useState("engineering");
    const [cmp, setCmp] = useState(revs.at(-1)?.no ?? null);
    const diff = useMemo(() => cmp ? eng_exports.revisions.compare(f, cmp) : null, [f, cmp]);
    const doIssue = () => {
      const r = commit(`Issue ${kind} revision`, (x2) => eng_exports.revisions.issue(x2, { label: label2, kind, by: whoAmI() }), ["home", "binder"]);
      if (r.ok) {
        setLabel("");
        setCmp(r.result.no);
        toast(`Revision ${r.result.no} issued and frozen. Later changes are listed against it.`);
      }
    };
    const nm = (k, id, rec) => k === "cables" ? rec?.tag : k === "devices" ? rec?.label : k === "ports" ? `${f.devices[rec?.deviceId]?.label ?? ""} ${rec?.label}` : rec?.code || rec?.name || id;
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Revisions"), h("h2", null, revs.length ? `Revision ${revs.at(-1).no} is current` : "No revision issued yet"))),
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Issue a revision"),
        h("p", { className: "glp-faint" }, "Freezes the current devices, ports, connections, racks, patch panels and looms. Issued revisions are never edited; later changes are listed against them. Publishing to crew stays in the Show binder."),
        h(
          "div",
          { className: "glp-row" },
          h("input", { placeholder: `Label (default Rev ${(revs.at(-1)?.no ?? 0) + 1})`, value: label2, onChange: (e) => setLabel(e.target.value) }),
          h(Select, { value: kind, onChange: setKind, options: Object.entries(eng_exports.revisions.REV_KINDS) }),
          h(Btn, { primary: true, onClick: doIssue }, "Issue revision")
        )
      ),
      revs.length > 0 && h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["No", "Label", "Kind", "Issued", "By", "Connections", "Devices", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, [...revs].reverse().map((r) => h(
          "tr",
          { key: r.id },
          h("td", null, r.no),
          h("td", null, r.label),
          h("td", null, eng_exports.revisions.REV_KINDS[r.kind] ?? r.kind),
          h("td", null, new Date(r.issuedAt).toLocaleString()),
          h("td", null, r.issuedBy || "\u2014"),
          h("td", null, r.counts.cables),
          h("td", null, r.counts.devices),
          h("td", null, h(Btn, { small: true, onClick: () => setCmp(r.no), "data-primary": cmp === r.no || void 0 }, "Compare with now"))
        )))
      ),
      diff && h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Changes since revision ${diff.from}: ${diff.total}`),
        diff.total === 0 ? h("p", { className: "glp-dim" }, "Nothing has changed since this revision.") : ["cables", "devices", "ports", "racks", "patchPanels", "looms"].map((k) => {
          const d = diff[k];
          if (!d.added.length && !d.removed.length && !d.changed.length) return null;
          return h(
            "div",
            { key: k },
            h("b", null, { cables: "Connections", devices: "Devices", ports: "Ports", racks: "Racks", patchPanels: "Patch panels", looms: "Looms" }[k]),
            h(
              "ul",
              { className: "gle-list" },
              d.added.map((x2) => h("li", { key: "a" + x2.id }, h(Pill, { tone: "ok" }, "added"), " ", nm(k, x2.id, x2.now))),
              d.removed.map((x2) => h("li", { key: "r" + x2.id }, h(Pill, { tone: "bad" }, "removed"), " ", nm(k, x2.id, x2.was))),
              d.changed.map((x2) => h("li", { key: "c" + x2.id }, h(Pill, { tone: "warn" }, "changed"), " ", nm(k, x2.id, x2.now), h("span", { className: "glp-faint" }, " \xB7 ", x2.fields.map((fl) => `${fl}: ${JSON.stringify(x2.was[fl])} \u2192 ${JSON.stringify(x2.now[fl])}`).join("; "))))
            )
          );
        })
      ),
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Application version"),
        h("p", null, h("b", null, LABEL)),
        h("ul", { className: "gle-list" }, CHANGELOG.map((c) => h("li", { key: c.v }, h("b", null, c.v), ` \xB7 ${c.date}`, h("ul", null, c.notes.map((n, i) => h("li", { key: i, className: "glp-faint" }, n)))))),
        (f.appMeta?.repairs ?? []).length > 0 && F2(h("div", { className: "glp-cap" }, "Load-time repairs on this show"), h("ul", { className: "gle-list" }, f.appMeta.repairs.map((r, i) => h("li", { key: i }, new Date(r.at).toLocaleString(), ": ", r.fixes.map((x2) => `${x2.path} (${x2.fix})`).join(", ")))))
      )
    );
  }

  // src/production/ui/eng/cables.js
  function ConnectForm2({ from, to, onDone, initial = null }) {
    const f = useFile();
    const chk = eng_exports.wiring.checkConnection(f, from, to);
    const pa = f.ports[from];
    const sig = eng_exports.ports.portSignal(pa) !== "UNASSIGNED" ? eng_exports.ports.portSignal(pa) : eng_exports.ports.portSignal(f.ports[to]);
    const kind = eng_exports.model.cableKind(f, { source_port_id: from, destination_port_id: to });
    const auto = eng_exports.ids.nextCode(f, kind.kind, kind.rackId ? { rack: eng_exports.model.rackCode(f.racks[kind.rackId]) } : {});
    const [v, setV] = useState({ spec: "", lengthM: "", signalName: "", signalType: sig, code: "", color: "#FFFFFF", notes: "", ...initial ?? {} });
    const specs = useMemo(() => [...new Set(Object.values(f.cables).map((c) => c.cable_type_model).filter(Boolean))].sort(), [f.cables]);
    const lens = [0.3, 0.5, 1, 1.5, 2, 3, 5, 10, 15, 20, 25, 30, 50, 75, 100];
    const save4 = () => {
      const r = commit(`Connect ${v.code || auto}`, (x2) => eng_exports.wiring.connect(x2, { from, to, ...v, lengthM: v.lengthM === "" ? null : v.lengthM }), ["signal", "racks", "binder"]);
      if (!r.ok) return;
      if (r.result.error) return toast(r.result.error, true);
      toast(`${r.result.code} created.${r.result.warns?.length ? " " + r.result.warns.join(" ") : ""}`, !!r.result.warns?.length);
      onDone?.(r.result.id);
    };
    const set2 = (k) => (e) => setV({ ...v, [k]: e.target.value });
    return h(
      "div",
      { className: "glp-form gle-connect" },
      h(
        "div",
        { className: "gle-kv" },
        h("span", null, "From"),
        h("b", null, eng_exports.model.portLocation(f, from)),
        h("span", null, "To"),
        h("b", null, eng_exports.model.portLocation(f, to)),
        h("span", null, "Type"),
        h("span", null, kind.kind === "internal" ? "Internal (same rack)" : "External")
      ),
      chk.errs.map((e, i) => h("p", { key: i, className: "glp-bad" }, e)),
      chk.warns.map((e, i) => h("p", { key: i, className: "glp-warn" }, e)),
      h("label", { className: "glp-f" }, "Cable type", h("input", { list: "gle-specs", value: v.spec, onChange: set2("spec"), placeholder: "e.g. 3G-SDI coax, Cat6, OM3 LC-LC" }), h("datalist", { id: "gle-specs" }, specs.map((s) => h("option", { key: s, value: s })))),
      h("label", { className: "glp-f" }, "Length (m)", h("input", { type: "number", step: "0.1", min: 0, list: "gle-lens", value: v.lengthM, onChange: set2("lengthM") }), h("datalist", { id: "gle-lens" }, lens.map((l) => h("option", { key: l, value: l })))),
      h("label", { className: "glp-f" }, "Signal name", h("input", { value: v.signalName, onChange: set2("signalName"), placeholder: "e.g. PLAYBACK MAIN" })),
      h("label", { className: "glp-f" }, "Signal type", h(Select, { value: v.signalType, onChange: (x2) => setV({ ...v, signalType: x2 }), options: eng_exports.ports.SIGNALS.map((s) => [s.id, s.name]) })),
      h("label", { className: "glp-f" }, "Cable ID", h("input", { value: v.code, onChange: set2("code"), placeholder: auto })),
      h("label", { className: "glp-f" }, "Colour", h("input", { type: "color", value: v.color, onChange: set2("color") })),
      h("label", { className: "glp-f", style: { gridColumn: "1/-1" } }, "Notes", h("input", { value: v.notes, onChange: set2("notes") })),
      h("div", { className: "glp-row", style: { gridColumn: "1/-1" } }, h(Btn, { primary: true, disabled: chk.errs.length > 0, onClick: save4 }, "Save connection"), onDone && h(Btn, { onClick: () => onDone(null) }, "Cancel"))
    );
  }
  function CableTable({ cables, focus = null, cols = "all" }) {
    const f = useFile();
    const [edit, setEdit] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const rows = useMemo(() => cables.map((c) => eng_exports.wiring.describe(f, c)).sort((a, b) => a.code.localeCompare(b.code, void 0, { numeric: true })), [f, cables]);
    if (!rows.length) return h(Empty, { title: "No connections here yet." });
    const del = (id) => {
      const imp = eng_exports.wiring.deleteImpact(getFile(), id);
      if (imp.lines.length) return setConfirm(imp);
      commit(`Delete ${imp.cable.cable_tag}`, (x2) => eng_exports.wiring.removeConnection(x2, id, { confirm: true }), ["signal", "racks", "binder"]);
    };
    const upd = (id, patch) => {
      const r = commit("Edit connection", (x2) => eng_exports.wiring.updateConnection(x2, id, patch), ["signal", "racks", "binder"]);
      r.ok && r.result?.error && toast(r.result.error, true);
    };
    return F2(
      h("div", { className: "gle-scroll" }, h(
        "table",
        { className: "glp-table gle-sched" },
        h("thead", null, h("tr", null, ["Cable ID", "From", "To", "Signal", "Type", "Length", "Conn A \u2192 B", cols === "external" ? "Loom / case" : "Rack", "Status", "Verify", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, rows.map((d) => h(
          "tr",
          { key: d.id, "data-focus": focus === d.id || void 0 },
          h("td", null, h("b", null, d.code), d.revision ? h("span", { className: "glp-faint" }, ` r${d.revision}`) : null),
          h("td", null, d.from),
          h("td", null, d.to),
          h("td", null, h(SignalTag, { id: d.signal }), d.signalName ? h("div", { className: "glp-faint" }, d.signalName) : null),
          h("td", null, edit === d.id ? h("input", { defaultValue: d.spec, onBlur: (e) => upd(d.id, { spec: e.target.value }) }) : d.spec || h("span", { className: "glp-warn" }, "none")),
          h("td", null, edit === d.id ? h("input", { type: "number", step: "0.1", defaultValue: d.m ?? "", onBlur: (e) => upd(d.id, { lengthM: e.target.value === "" ? null : +e.target.value }), style: { width: 70 } }) : d.ft != null ? fmtLen(d.ft) : h("span", { className: "glp-warn" }, "none")),
          h("td", null, `${d.connA || "?"} \u2192 ${d.connB || "?"}`),
          h("td", null, cols === "external" ? [d.loom, d.caseId ? f.truck.cases.find((k) => k.id === d.caseId)?.label ?? "case" : null].filter(Boolean).join(" \xB7 ") || "\u2014" : d.rack || "\u2014"),
          h("td", null, d.fault ? h(Pill, { tone: "bad" }, "FAULT") : d.state),
          h("td", null, d.verify),
          h(
            "td",
            { className: "gle-actions" },
            h(Btn, { small: true, onClick: () => openTrace({ cableId: d.id }) }, "Trace"),
            h(Btn, { small: true, onClick: () => setEdit(edit === d.id ? null : d.id) }, edit === d.id ? "Done" : "Edit"),
            h(Btn, { small: true, danger: true, onClick: () => del(d.id) }, "Delete")
          )
        )))
      )),
      confirm && h(
        Modal,
        { title: `Delete ${confirm.cable.cable_tag}?`, onClose: () => setConfirm(null), footer: F2(h(Btn, { danger: true, onClick: () => {
          commit(`Delete ${confirm.cable.cable_tag}`, (x2) => eng_exports.wiring.removeConnection(x2, confirm.cable.id, { confirm: true }), ["signal", "racks", "binder"]);
          setConfirm(null);
        } }, "Delete connection"), h(Btn, { onClick: () => setConfirm(null) }, "Keep it")) },
        h("p", null, "This connection is referenced by:"),
        h("ul", null, confirm.lines.map((l, i) => h("li", { key: i }, l))),
        h("p", { className: "glp-faint" }, "Deleting removes it from its loom. Issued revisions keep their frozen copy. Undo is available.")
      )
    );
  }
  var traceState = null;
  var subs2 = /* @__PURE__ */ new Set();
  function openTrace(start) {
    traceState = { start, dir: "down" };
    subs2.forEach((s) => s());
  }
  function useTraceState() {
    return R2().useSyncExternalStore((cb) => (subs2.add(cb), () => subs2.delete(cb)), () => traceState);
  }
  function TraceModal() {
    const st = useTraceState();
    if (!st) return null;
    const close = () => {
      traceState = null;
      subs2.forEach((s) => s());
    };
    return h(Modal, { title: "Signal trace", onClose: close }, h(TracePanel, { start: st.start, onNavigate: close }));
  }
  function TracePanel({ start, onNavigate }) {
    const f = useFile();
    const [dir, setDir] = useState("down");
    const t = useMemo(() => eng_exports.trace.trace(f, start, { dir }), [f, start, dir]);
    const go2 = (to) => {
      onNavigate?.();
      location.hash = to;
    };
    const label2 = start.cableId ? f.cables[start.cableId]?.cable_tag : start.deviceId ? f.devices[start.deviceId]?.label : eng_exports.model.portName(f, start.portId ?? start);
    return h(
      "div",
      { className: "gle-trace" },
      h(
        "div",
        { className: "glp-row" },
        h("b", null, `From ${label2}`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, "data-primary": dir === "down" || void 0, onClick: () => setDir("down") }, "Downstream \u2192"),
        h(Btn, { small: true, "data-primary": dir === "up" || void 0, onClick: () => setDir("up") }, "\u2190 Upstream")
      ),
      !t.paths.length && h("p", { className: "glp-dim" }, "Nothing is connected here."),
      t.loops > 0 && h("p", { className: "glp-warn" }, `${t.loops} circular connection(s) detected and stopped.`),
      t.truncated && h("p", { className: "glp-warn" }, "More than 200 paths; showing the first 200."),
      t.paths.map((p, i) => h(
        "section",
        { key: i, className: "gle-path" },
        h(
          "div",
          { className: "glp-row" },
          h("b", null, `Path ${i + 1}`),
          h(Pill, { tone: p.status === "verified" ? "ok" : p.status === "configured" ? "info" : "warn" }, p.status),
          h("span", { className: "glp-faint" }, `${p.cableCount} cable(s) \xB7 ${fmtLen(p.lengthFt)}${p.unknownLengths ? ` + ${p.unknownLengths} unknown` : ""} \xB7 ${p.formats.map((x2) => eng_exports.ports.SIGNAL_BY_ID[x2]?.name ?? x2).join(" \u2192 ") || "format unknown"}${p.conversions ? ` \xB7 ${p.conversions} conversion(s)` : ""}`)
        ),
        h(
          "ol",
          { className: "gle-hops" },
          p.segments.length ? h("li", null, h(PortLink, { f, pid: p.segments[0].from, go: go2 })) : null,
          p.segments.map((s, j) => F2(
            h("li", { key: "s" + j, className: `gle-hop-${s.type}` }, s.type === "cable" ? h("a", { className: "glp-link", href: hrefFor(f, { cable: s.cable.id }), onClick: (e) => {
              e.preventDefault();
              go2(hrefFor(f, { cable: s.cable.id }));
            } }, `${s.cable.cable_tag}`, h("span", { className: "glp-faint" }, ` ${s.cable.cable_type_model || "no type"} \xB7 ${fmtLen(eng_exports.wiring.lengthFt(s.cable))} \xB7 ${s.cable.verification?.status ?? "unverified"}`)) : s.type === "route" ? h("span", { className: "glp-faint" }, "router/switcher crosspoint (configured)") : h("span", { className: "glp-faint" }, s.link?.kind === "convert" ? "conversion" : s.link?.kind === "split" ? "breakout" : "internal mapping")),
            h("li", { key: "p" + j }, h(PortLink, { f, pid: s.to, go: go2 }))
          ))
        ),
        h("div", { className: "glp-faint" }, `Ends: ${{ destination: "final destination", open: "open end (no onward cable)", unconnected: "not connected", loop: "circular connection", limit: "depth limit", unrouted: "router input with no configured crosspoint" }[p.reason]}`),
        p.assumptions.length > 0 && h("ul", { className: "gle-assume" }, p.assumptions.map((a, k) => h("li", { key: k }, a)))
      ))
    );
  }
  function PortLink({ f, pid, go: go2 }) {
    const p = f.ports[pid];
    const d = p ? f.devices[p.deviceId] : null;
    const to = d?.eng?.panelId ? q("patch", { p: d.eng.panelId }) : hrefFor(f, { device: d?.id });
    return h("a", { className: "glp-link", href: to ?? "#", onClick: (e) => {
      e.preventDefault();
      to && go2(to);
    } }, eng_exports.model.portLocation(f, pid));
  }
  function TraceView() {
    const f = useFile();
    const Q = new URLSearchParams(location.hash.split("?")[1] ?? "");
    const qc = Q.get("c") && f.cables[Q.get("c")];
    const qp = Q.get("port") && f.ports[Q.get("port")];
    const [dev, setDev] = useState(qp && qp.deviceId || qc && f.ports[qc.source_port_id]?.deviceId || (f.devices[Q.get("d")] ? Q.get("d") : ""));
    const [port, setPort] = useState(qp && qp.id || qc && qc.source_port_id || "");
    const devs = Object.values(f.devices).sort((a, b) => a.label.localeCompare(b.label));
    const ports = dev ? eng_exports.model.portsOf(f, dev) : [];
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Signal trace"), h("h2", null, "Follow a signal end to end"))),
      h(
        "div",
        { className: "glp-row" },
        h(Select, { value: dev, onChange: (v) => {
          setDev(v);
          setPort("");
        }, options: [["", "Pick equipment"], ...devs.map((d) => [d.id, d.label])], "aria-label": "Equipment" }),
        h(Select, { value: port, onChange: setPort, options: [["", ports.length ? "Pick a port (or trace all outputs)" : "\u2014"], ...ports.map((p) => [p.id, `${p.label} (${p.dir})`])], "aria-label": "Port" })
      ),
      dev && h(TracePanel, { start: port ? { portId: port } : { deviceId: dev } })
    );
  }
  function CablingView() {
    const f = useFile();
    const Q = new URLSearchParams(location.hash.split("?")[1] ?? "");
    const [mode, setMode] = useState("click");
    const [a, setA] = useState(null);
    const [pair, setPair] = useState(null);
    const [filter, setFilter] = useState("");
    const ext = Object.values(f.cables).filter((c) => eng_exports.model.cableKind(f, c).kind === "external");
    const shown = ext.filter((c) => !filter || `${c.cable_tag} ${eng_exports.model.portName(f, c.source_port_id)} ${eng_exports.model.portName(f, c.destination_port_id)} ${c.signal_name ?? ""}`.toLowerCase().includes(filter.toLowerCase()));
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Show cabling"), h("h2", null, `${ext.length} external connections`)),
        h("span", { className: "glp-sp" }),
        ["click", "auto"].map((m) => h(Btn, { key: m, small: true, "data-primary": mode === m || void 0, onClick: () => setMode(m) }, { click: "Click / drag to connect", auto: "Assisted patching" }[m]))
      ),
      mode === "click" && h(SystemBoard, { a, setA, onPair: setPair }),
      mode === "auto" && h(AutoPatch),
      pair && h(Modal, { title: "New connection", onClose: () => setPair(null) }, h(ConnectForm2, { from: pair.from, to: pair.to, onDone: () => setPair(null) })),
      h("div", { className: "glp-row" }, h("h3", { className: "gle-h" }, "External cable schedule"), h("span", { className: "glp-sp" }), h("input", { placeholder: "Filter", value: filter, onChange: (e) => setFilter(e.target.value) })),
      h(CableTable, { cables: shown, cols: "external", focus: Q.get("c") }),
      h(TraceModal)
    );
  }
  function SystemBoard({ a, setA, onPair }) {
    const f = useFile();
    const [open, setOpen] = useState({});
    const [drag, setDrag] = useState(null);
    const idx = eng_exports.model.cableIndex(f);
    const racks = Object.values(f.racks);
    const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId && eng_exports.model.portsOf(f, d.id).length);
    const pick2 = (pid) => {
      if (!a) return setA(pid);
      if (a === pid) return setA(null);
      onPair({ from: a, to: pid });
      setA(null);
    };
    const chip = (p) => h("button", { key: p.id, type: "button", className: "gle-pchip", "data-pick": a === p.id || void 0, "data-used": idx.has(p.id) || void 0, style: { "--sig": eng_exports.ports.SIGNAL_BY_ID[eng_exports.ports.portSignal(p)]?.color }, onClick: () => pick2(p.id), draggable: true, onDragStart: () => setDrag(p.id), onDragOver: (e) => e.preventDefault(), onDrop: () => {
      drag && drag !== p.id && onPair({ from: drag, to: p.id });
      setDrag(null);
    }, title: `${eng_exports.model.portName(f, p.id)} \xB7 ${p.connector}${idx.has(p.id) ? " \xB7 in use: " + idx.get(p.id).map((c) => c.cable_tag).join(", ") : ""}` }, p.label.replace(/^Front /, "F").replace(/^Rear /, "R"));
    const rackExternal = (r) => {
      const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === r.id);
      return devs.flatMap((d) => eng_exports.model.portsOf(f, d.id).filter((p) => d.eng?.panelId ? p.side === "front" : !(idx.get(p.id) ?? []).some((c) => eng_exports.model.cableKind(f, c).kind === "internal")));
    };
    return h(
      "div",
      { className: "gle-board" },
      a && h("p", { className: "glp-faint" }, `Source: ${eng_exports.model.portLocation(f, a)}. Click or drop on a destination.`),
      h(
        "div",
        { className: "gle-blocks" },
        racks.map((r) => h(
          "div",
          { key: r.id, className: "gle-block" },
          h("div", { className: "glp-row" }, h("b", null, r.name), h("span", { className: "glp-sp" }), h(Btn, { small: true, onClick: () => setOpen({ ...open, [r.id]: !open[r.id] }), "aria-expanded": !!open[r.id] }, open[r.id] ? "Collapse" : "Expand"), h(Link, { to: q("rack", { r: r.id }), className: "glp-link" }, "Rack \u2192")),
          open[r.id] ? Object.values(f.devices).filter((d) => d.rack?.rackId === r.id).sort((x2, y) => y.rack.ru - x2.rack.ru).map((d) => h("div", { key: d.id, className: "gle-subblock" }, h("span", { className: "glp-faint" }, d.label), h("div", { className: "gle-chips" }, eng_exports.model.portsOf(f, d.id).map(chip)))) : h("div", { className: "gle-chips" }, rackExternal(r).map(chip))
        )),
        loose.map((d) => h("div", { key: d.id, className: "gle-block" }, h("b", null, d.label), h("span", { className: "glp-faint" }, ` ${d.zone ?? ""}`), h("div", { className: "gle-chips" }, eng_exports.model.portsOf(f, d.id).map(chip))))
      )
    );
  }
  function AutoPatch() {
    const f = useFile();
    const racks = Object.values(f.racks);
    const [src, setSrc] = useState(racks[0]?.id ?? "");
    const [dst, setDst] = useState(racks[1]?.id ?? "");
    const [sig, setSig] = useState("SDI");
    const [spares, setSpares] = useState("0");
    const [spec, setSpec] = useState("");
    const [lengthM, setLengthM] = useState("");
    const [plan, setPlan] = useState(null);
    const propose2 = () => setPlan(eng_exports.autopatch.propose(f, { srcRack: src, dstRack: dst, signal: sig, reserveSpares: +spares }));
    const apply = () => {
      const r = commit(`Assisted patch ${plan.pairs.length} connections`, (x2) => eng_exports.autopatch.commitPlan(x2, plan, { spec, lengthM: lengthM === "" ? null : +lengthM }), ["signal", "racks", "binder"]);
      if (r.ok) {
        toast(`${r.result.made.length} connections created${r.result.skipped.length ? `, ${r.result.skipped.length} skipped (${r.result.skipped[0]})` : ""}.`);
        setPlan(null);
      }
    };
    if (racks.length < 2) return h(Empty, { title: "Assisted patching needs two racks." });
    return h(
      "section",
      { className: "glp-panel" },
      h(
        "div",
        { className: "glp-row" },
        h(Select, { value: src, onChange: setSrc, options: racks.map((r) => [r.id, r.name]), "aria-label": "Source system" }),
        "\u2192",
        h(Select, { value: dst, onChange: setDst, options: racks.map((r) => [r.id, r.name]), "aria-label": "Destination system" }),
        h(Select, { value: sig, onChange: setSig, options: eng_exports.ports.SIGNALS.map((s) => [s.id, s.name]), "aria-label": "Signal group" }),
        h("label", { className: "glp-faint" }, "Reserve spares ", h("input", { type: "number", min: 0, value: spares, onChange: (e) => setSpares(e.target.value), style: { width: 50 } })),
        h(Btn, { primary: true, onClick: propose2 }, "Propose")
      ),
      h("p", { className: "glp-faint" }, "Prefers patch-panel fronts, keeps every existing connection, never overwrites. Nothing changes until you commit."),
      plan && F2(
        plan.notes.map((n, i) => h("p", { key: i, className: "glp-warn" }, n)),
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["From", "To", "Signal"].map((x2) => h("th", { key: x2 }, x2)))),
          h("tbody", null, plan.pairs.map((p, i) => h("tr", { key: i }, h("td", null, eng_exports.model.portLocation(f, p.from)), h("td", null, eng_exports.model.portLocation(f, p.to)), h("td", null, p.signalName || "\u2014"))))
        ),
        h(
          "div",
          { className: "glp-row" },
          h("input", { placeholder: "Cable type for all", value: spec, onChange: (e) => setSpec(e.target.value) }),
          h("input", { type: "number", placeholder: "Length m", value: lengthM, onChange: (e) => setLengthM(e.target.value), style: { width: 90 } }),
          h(Btn, { primary: true, disabled: !plan.pairs.length, onClick: apply }, `Commit ${plan.pairs.length} connections`),
          h(Btn, { onClick: () => setPlan(null) }, "Discard")
        )
      )
    );
  }

  // src/production/ui/eng/docs.js
  var stamp = (f) => `${(f.show?.name || "show").replace(/[^\w-]+/g, "_")}`;
  var save = (name, data, type) => {
    try {
      download(name, data instanceof Uint8Array ? new Blob([data], { type }) : data, type);
    } catch (e) {
      toast(`Could not save ${name}: ${e.message}`, true);
    }
  };
  function rackDocs(f, rack) {
    const code = eng_exports.model.rackCode(rack);
    return [
      { id: "pkg", name: "Rack package (print / PDF)", run: () => save(`${stamp(getFile())}_${code}_package.html`, eng_exports.docs.rackPackage(getFile(), getFile().racks[rack.id]), "text/html") },
      { id: "xlsx", name: "Workbook (XLSX)", run: () => save(`${stamp(getFile())}_${code}.xlsx`, eng_exports.files.xlsx(eng_exports.docs.rackWorkbookSheets(getFile(), getFile().racks[rack.id])), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") },
      { id: "csv-int", name: "Internal schedule (CSV)", run: () => {
        const x2 = getFile();
        save(`${stamp(x2)}_${code}_internal.csv`, eng_exports.files.csv(eng_exports.docs.cableRows(x2, eng_exports.wiring.cablesForRack(x2, rack.id).internal)), "text/csv");
      } },
      { id: "csv-ext", name: "External schedule (CSV)", run: () => {
        const x2 = getFile();
        save(`${stamp(x2)}_${code}_external.csv`, eng_exports.files.csv(eng_exports.docs.cableRows(x2, eng_exports.wiring.cablesForRack(x2, rack.id).external)), "text/csv");
      } },
      { id: "svg", name: "Elevations (SVG)", run: () => {
        const x2 = getFile();
        const r = x2.racks[rack.id];
        save(`${stamp(x2)}_${code}_front.svg`, eng_exports.docs.rackSvg(x2, r, "front"), "image/svg+xml");
        save(`${stamp(x2)}_${code}_rear.svg`, eng_exports.docs.rackSvg(x2, r, "rear"), "image/svg+xml");
      } },
      { id: "zip", name: "Everything (ZIP)", run: () => {
        const x2 = getFile();
        const r = x2.racks[rack.id];
        const cab = eng_exports.wiring.cablesForRack(x2, rack.id);
        const files = [
          { name: `${code}_package.html`, data: eng_exports.docs.rackPackage(x2, r) },
          { name: `${code}.xlsx`, data: eng_exports.files.xlsx(eng_exports.docs.rackWorkbookSheets(x2, r)) },
          { name: `${code}_internal.csv`, data: eng_exports.files.csv(eng_exports.docs.cableRows(x2, cab.internal)) },
          { name: `${code}_external.csv`, data: eng_exports.files.csv(eng_exports.docs.cableRows(x2, cab.external)) },
          { name: `${code}_front.svg`, data: eng_exports.docs.rackSvg(x2, r, "front") },
          { name: `${code}_rear.svg`, data: eng_exports.docs.rackSvg(x2, r, "rear") },
          { name: `${code}.json`, data: JSON.stringify(eng_exports.racks.rackToTemplate(x2, rack.id, r.name), null, 2) }
        ];
        save(`${stamp(x2)}_${code}.zip`, eng_exports.files.zip(files), "application/zip");
      } }
    ];
  }
  function panelDocs(f, p) {
    return [
      { id: "svg", name: "Drawing (SVG)", run: () => {
        const x2 = getFile();
        const q2 = x2.patchPanels[p.id];
        save(`${q2.code}_front.svg`, eng_exports.docs.panelSvg(x2, q2, "front"), "image/svg+xml");
        save(`${q2.code}_rear.svg`, eng_exports.docs.panelSvg(x2, q2, "rear"), "image/svg+xml");
      } },
      { id: "csv", name: "Schedule (CSV)", run: () => {
        const x2 = getFile();
        const q2 = x2.patchPanels[p.id];
        save(`${q2.code}_schedule.csv`, eng_exports.files.csv(eng_exports.docs.panelRows(x2, q2)), "text/csv");
      } },
      { id: "strip", name: "ID strip (print)", run: () => {
        const x2 = getFile();
        const q2 = x2.patchPanels[p.id];
        save(`${q2.code}_strip.html`, eng_exports.docs.panelStrip(x2, q2), "text/html");
      } }
    ];
  }

  // src/production/ui/eng/patch.js
  function PatchView() {
    const Q = useQuery();
    const f = useFile();
    const p = f.patchPanels[Q.get("p")];
    const rack = p ? f.racks[p.rackId] : null;
    const [sel, setSel] = useState(Q.get("p"));
    const qP = Q.get("p");
    useEffect(() => {
      if (qP) setSel(qP);
    }, [qP]);
    if (!p || !rack) {
      const list = Object.values(f.patchPanels).filter((x2) => x2.deviceId);
      return F2(
        h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Patch panels"), h("h2", null, `${list.length} designed panels`))),
        list.length ? h("ul", { className: "gle-list" }, list.map((x2) => h("li", { key: x2.id }, h(Link, { to: q("patch", { p: x2.id }), className: "glp-link" }, `${x2.code} \xB7 ${x2.name}`), h("span", { className: "glp-faint" }, ` in ${f.racks[x2.rackId]?.name ?? "?"}`)))) : h(Empty, { title: "No designed patch panels yet." }, h("p", { className: "glp-dim" }, "Open a rack \u203A Patch panels to create one."))
      );
    }
    return F2(h("div", { className: "glp-head" }, h("div", null, h(Link, { to: q("rack", { r: rack.id, tab: "panels" }), className: "glp-link glp-cap" }, `\u2039 ${rack.name}`), h("h2", null, `${p.code} \xB7 ${p.name}`))), h(PanelDesigner, { rack, panelId: sel, setPanel: setSel }), h(TraceModal));
  }
  function PanelDesigner({ rack, panelId, setPanel }) {
    const f = useFile();
    const panels = Object.values(f.patchPanels).filter((p2) => p2.rackId === rack.id && p2.deviceId);
    const p = panelId ? f.patchPanels[panelId] : null;
    return h(
      "div",
      { className: "gle-pp" },
      h(
        "div",
        { className: "glp-row" },
        panels.map((x2) => h(Btn, { key: x2.id, small: true, "data-primary": x2.id === panelId || void 0, onClick: () => setPanel(x2.id) }, x2.code)),
        h("span", { className: "glp-sp" })
      ),
      h(NewPanel, { rack, onMade: setPanel }),
      p && p.rackId === rack.id ? h(PanelEditor, { p }) : panels.length ? h("p", { className: "glp-dim" }, "Pick a panel above.") : null
    );
  }
  function NewPanel({ rack, onMade }) {
    const [v, setV] = useState({ preset: "bnc-16", rows: 1, cols: 16, connector: "BNC", ru: 1, at: "", name: "", side: "front", dept: "" });
    const [open, setOpen] = useState(false);
    const pick2 = (id) => {
      const pr = eng_exports.patch.PRESETS.find((x2) => x2.id === id);
      setV({ ...v, preset: id, rows: pr.rows, cols: pr.cols, connector: pr.connector, ru: pr.ru });
    };
    const make = () => {
      const r = commit("New patch panel", (x2) => {
        const at = v.at ? +v.at : eng_exports.racks.firstFree(x2, rack.id, +v.ru, v.side);
        if (at == null) return { error: `No free ${v.ru} RU space in this rack.` };
        const clash = eng_exports.racks.fits(x2, rack.id, at, +v.ru, v.side);
        if (clash) return { error: clash };
        return eng_exports.patch.createPanel(x2, { rackId: rack.id, ru: +v.ru, at, side: v.side, rows: +v.rows, cols: +v.cols, connector: v.connector, name: v.name, dept: v.dept });
      }, ["racks", "signal", "binder"]);
      if (r.ok && r.result?.error) return toast(r.result.error, true);
      if (r.ok) {
        setOpen(false);
        onMade(r.result.id);
        toast(`${r.result.code} created. Every position is a mapped feedthrough until you change it.`);
      }
    };
    if (!open) return h(Btn, { primary: true, small: true, onClick: () => setOpen(true) }, "+ New patch panel");
    const set2 = (k) => (e) => setV({ ...v, [k]: e.target.value });
    return h(
      "section",
      { className: "glp-panel glp-form" },
      h("label", { className: "glp-f" }, "Layout", h(Select, { value: v.preset, onChange: pick2, options: eng_exports.patch.PRESETS.map((x2) => [x2.id, x2.name]) })),
      h("label", { className: "glp-f" }, "Name", h("input", { value: v.name, onChange: set2("name"), placeholder: "e.g. Playback outputs" })),
      h("label", { className: "glp-f" }, "Rows", h("input", { type: "number", min: 1, max: 8, value: v.rows, onChange: set2("rows") })),
      h("label", { className: "glp-f" }, "Connectors per row", h("input", { type: "number", min: 1, max: 48, value: v.cols, onChange: set2("cols") })),
      h("label", { className: "glp-f" }, "Connector", h(Select, { value: v.connector, onChange: (c) => setV({ ...v, connector: c }), options: eng_exports.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
      h("label", { className: "glp-f" }, "Height (RU)", h("input", { type: "number", min: 1, max: 4, value: v.ru, onChange: set2("ru") })),
      h("label", { className: "glp-f" }, "Rack position (U)", h("input", { type: "number", min: 1, max: rack.ru, value: v.at, onChange: set2("at"), placeholder: "first free from top" })),
      h("label", { className: "glp-f" }, "Mounted", h(Select, { value: v.side, onChange: (s) => setV({ ...v, side: s }), options: [["front", "Front"], ["rear", "Rear"]] })),
      h("label", { className: "glp-f" }, "Department", h("input", { value: v.dept, onChange: set2("dept") })),
      h("div", { className: "glp-row", style: { gridColumn: "1/-1" } }, h(Btn, { primary: true, onClick: make }, "Create panel"), h(Btn, { onClick: () => setOpen(false) }, "Cancel"))
    );
  }
  function PanelEditor({ p }) {
    const f = useFile();
    const [key2, setKey] = useState(p.connectors[0]?.key);
    const [side, setSide] = useState("front");
    const idx = eng_exports.model.cableIndex(f);
    const cols = p.cols;
    const S = 34;
    const W = cols * S + 20;
    const H = p.rows.length * (S + 14) + 16;
    const draw = (sd) => h(
      "svg",
      { viewBox: `0 0 ${W} ${H}`, width: Math.min(W, 1100), className: "gle-ppsvg", role: "img", "aria-label": `${p.code} ${sd}` },
      h("rect", { x: 1, y: 1, width: W - 2, height: H - 2, rx: 4, className: "gle-ppbody" }),
      p.connectors.map((x3, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = 10 + c * S + S / 2;
        const cy = 12 + r * (S + 14) + S / 2;
        const pid = sd === "front" ? x3.front : Array.isArray(x3.rear) ? x3.rear[0] : x3.rear;
        const used = pid && idx.has(pid);
        const sig = eng_exports.ports.SIGNAL_BY_ID[x3.signal] ?? eng_exports.ports.SIGNAL_BY_ID.UNASSIGNED;
        const blank = x3.mode === "blank" || sd === "rear" && x3.mode === "front-only";
        return h(
          "g",
          { key: x3.key, className: "gle-ppc", "data-sel": key2 === x3.key || void 0, onClick: () => setKey(x3.key), tabIndex: 0, role: "button", "aria-label": `${x3.key} ${x3.label}`, onKeyDown: (e) => e.key === "Enter" && setKey(x3.key) },
          blank ? h("rect", { x: cx - 10, y: cy - 10, width: 20, height: 20, className: "gle-ppblank" }) : h("circle", { cx, cy, r: 11, style: { stroke: x3.color || sig.color }, "data-used": used || void 0, "data-spare": x3.spare || void 0 }),
          h("text", { x: cx, y: cy + 4, textAnchor: "middle", className: "gle-ppn" }, x3.key),
          h("text", { x: cx, y: cy + 24, textAnchor: "middle", className: "gle-ppl" }, (x3.label || "").slice(0, 6)),
          x3.mode === "crossed" && sd === "rear" && h("text", { x: cx + 12, y: cy - 8, className: "gle-ppx" }, "\xD7")
        );
      })
    );
    const x2 = p.connectors.find((c) => c.key === key2);
    return F2(
      h(
        "div",
        { className: "glp-row" },
        h(Btn, { small: true, "data-primary": side === "front" || void 0, onClick: () => setSide("front") }, "Front"),
        h(Btn, { small: true, "data-primary": side === "rear" || void 0, onClick: () => setSide("rear") }, "Rear"),
        h("span", { className: "glp-faint" }, `${eng_exports.model.rackCode(f.racks[p.rackId])} U${p.at} ${p.side} \xB7 ${p.connectors.length} positions`),
        h("span", { className: "glp-sp" }),
        panelDocs(f, p).map((d) => h(Btn, { key: d.id, small: true, onClick: d.run }, d.name)),
        h(Btn, { small: true, danger: true, onClick: () => {
          const r = commit(`Remove ${p.code}`, (y) => eng_exports.patch.removePanel(y, p.id, { confirm: true }), ["racks", "signal", "binder"]);
          r.ok && r.result?.error && toast(r.result.error, true);
        } }, "Remove panel")
      ),
      draw(side),
      x2 && h(ConnectorInspector, { p, x: x2 }),
      h("h3", { className: "gle-h" }, "Termination schedule"),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Pos", "Label", "Connector", "Signal", "Mapping", "Rear cable (internal)", "Front cable (external)"].map((y) => h("th", { key: y }, y)))),
        h("tbody", null, p.connectors.map((c) => {
          const rears = Array.isArray(c.rear) ? c.rear : c.rear ? [c.rear] : [];
          const rearKeys = rears.map((r) => p.connectors.find((z) => (z.ownRear ?? z.rear) === r)?.key ?? "?");
          return h(
            "tr",
            { key: c.key, "data-focus": key2 === c.key || void 0, onClick: () => setKey(c.key) },
            h("td", null, c.key),
            h("td", null, c.label || "\u2014"),
            h("td", null, c.connector),
            h("td", null, h(SignalTag, { id: c.signal })),
            h("td", null, c.mode === "thru" ? "Feedthrough" : c.mode === "crossed" ? `\u2192 Rear ${rearKeys.join(", ")}` : c.mode === "breakout" ? `\u2192 Rear ${rearKeys.join(", ")}` : c.mode),
            h("td", null, rears.flatMap((r) => idx.get(r) ?? []).map((cb) => cb.cable_tag).join(", ") || "\u2014"),
            h("td", null, (idx.get(c.front) ?? []).map((cb) => cb.cable_tag).join(", ") || "\u2014")
          );
        }))
      )
    );
  }
  function ConnectorInspector({ p, x: x2 }) {
    const f = useFile();
    const info = eng_exports.patch.inspect(f, p.id, x2.key, eng_exports.trace.trace);
    const [target, setTarget] = useState(x2.key);
    const upd = (patch) => {
      const r = commit(`Edit ${p.code} ${x2.key}`, (y) => eng_exports.patch.updateConnector(y, p.id, x2.key, patch), ["racks", "signal", "binder"]);
      r.ok && r.result?.error && toast(r.result.error, true);
    };
    const map = () => {
      const r = commit(`Map ${p.code} front ${x2.key} to rear ${target}`, (y) => eng_exports.patch.mapRear(y, p.id, x2.key, target), ["racks", "signal", "binder"]);
      r.ok && r.result?.error && toast(r.result.error, true);
    };
    const swap = () => {
      const r = commit(`Swap rear ${x2.key} and ${target}`, (y) => eng_exports.patch.swapRear(y, p.id, x2.key, target), ["racks", "signal", "binder"]);
      r.ok && r.result?.error && toast(r.result.error, true);
    };
    const cable = [...info.internal, ...info.external][0];
    return h(
      "section",
      { className: "glp-panel gle-insp2" },
      h(
        "div",
        { className: "glp-row" },
        h("b", null, info.id),
        h(Pill, { tone: info.test === "verified" ? "ok" : info.test === "failed" ? "bad" : "warn" }, info.test),
        h("span", { className: "glp-faint" }, info.position),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, onClick: () => openTrace({ portId: x2.front }) }, "Trace signal"),
        cable && h(Link, { to: hrefFor(f, { cable: cable.id }), className: "glp-btn", "data-small": true }, "Edit connection")
      ),
      h(
        "div",
        { className: "glp-form" },
        h("label", { className: "glp-f" }, "Label", h("input", { defaultValue: x2.label, key: x2.key + "l", onBlur: (e) => e.target.value !== x2.label && upd({ label: e.target.value }) })),
        h("label", { className: "glp-f" }, "Connector", h(Select, { value: x2.connector, onChange: (v) => upd({ connector: v }), options: eng_exports.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
        h("label", { className: "glp-f" }, "Signal", h(Select, { value: x2.signal, onChange: (v) => upd({ signal: v }), options: eng_exports.ports.SIGNALS.map((s) => [s.id, s.name]) })),
        h("label", { className: "glp-f" }, "Direction", h(Select, { value: x2.direction ?? "bidi", onChange: (v) => upd({ direction: v }), options: [["bidi", "Either way"], ["in", "Into the rack"], ["out", "Out of the rack"]] })),
        h("label", { className: "glp-f" }, "Format", h("input", { defaultValue: x2.format ?? "", key: x2.key + "f", placeholder: "e.g. 1080p59.94", onBlur: (e) => upd({ format: e.target.value }) })),
        h("label", { className: "glp-f" }, "Department", h("input", { defaultValue: x2.dept ?? "", key: x2.key + "d", onBlur: (e) => upd({ dept: e.target.value }) })),
        h("label", { className: "glp-f" }, "Colour", h("input", { type: "color", value: x2.color || "#7FD6CF", onChange: (e) => upd({ color: e.target.value }) })),
        h("label", { className: "glp-f" }, h("input", { type: "checkbox", checked: !!x2.spare, onChange: (e) => upd({ spare: e.target.checked }) }), " Spare (reserved)"),
        h("label", { className: "glp-f" }, "Mapping", h(Select, { value: x2.mode, onChange: (v) => upd({ mode: v }), options: eng_exports.patch.MODES.filter(([m]) => m !== "crossed" && m !== "breakout" || m === x2.mode) })),
        h("label", { className: "glp-f" }, "Front " + x2.key + " \u2192 rear", h("span", { className: "glp-row" }, h(Select, { value: target, onChange: setTarget, options: p.connectors.map((c) => [c.key, `Rear ${c.key}`]) }), h(Btn, { small: true, onClick: map }, "Map"), h(Btn, { small: true, onClick: swap }, "Swap")))
      ),
      h(
        "div",
        { className: "gle-kv" },
        h("span", null, "Internal"),
        h("span", null, info.internal.map((c) => `${c.cable_tag} ${eng_exports.model.portName(f, c.source_port_id === x2.rear ? c.destination_port_id : c.source_port_id)}`).join("; ") || "\u2014"),
        h("span", null, "External"),
        h("span", null, info.external.map((c) => `${c.cable_tag} \u2192 ${eng_exports.model.portLocation(f, c.source_port_id === x2.front ? c.destination_port_id : c.source_port_id)}`).join("; ") || "\u2014"),
        h("span", null, "Final destination"),
        h("span", null, info.finals.join("; ") || "\u2014")
      )
    );
  }

  // src/production/ui/eng/rackface.js
  var P = () => eng_exports.cablephys;
  var ZOOMS = [["24", "Small"], ["32", "Normal"], ["44", "Large"]];
  var ML = 0.95;
  var MT = 0.45;
  var MB = 0.6;
  var useRef = (v) => R2().useRef(v);
  var reduceMotion = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  };
  var pref = (k, d) => {
    try {
      return localStorage.getItem("genlock.rackface." + k) ?? d;
    } catch {
      return d;
    }
  };
  var savePref = (k, v) => {
    try {
      localStorage.setItem("genlock.rackface." + k, v);
    } catch {
    }
  };
  var METAL = "#c3c8d0";
  var DARK = "#15181d";
  var SHELL = "#2a2f37";
  var EDGE = "#6b7380";
  var GOLD = "#d9b44a";
  function Glyph({ fam, w, hh, dir }) {
    const r = Math.min(w, hh) / 2;
    const male = dir === "out";
    const pins = (pts, rad = r * 0.1) => pts.map(([x2, y], i) => h("circle", { key: i, cx: x2, cy: y, r: rad, fill: male ? GOLD : "#050608", stroke: male ? "none" : "#3a404a", strokeWidth: 0.015 }));
    switch (fam) {
      case "BNC":
      case "HD-BNC":
      case "Mini BNC":
        return F2(
          h("circle", { r, fill: METAL, stroke: "#7d848f", strokeWidth: 0.03 }),
          h("rect", { x: -r * 1.08, y: -r * 0.12, width: r * 2.16, height: r * 0.24, fill: "#9aa1ab" }),
          h("circle", { r: r * 0.62, fill: "#e3e6ea", stroke: "#7d848f", strokeWidth: 0.02 }),
          h("circle", { r: r * 0.36, fill: "#f4efe0" }),
          h("circle", { r: r * 0.1, fill: GOLD })
        );
      case "XLR 3":
      case "XLR 5":
      case "etherCON": {
        const kids = [h("circle", { key: "o", r, fill: SHELL, stroke: EDGE, strokeWidth: 0.03 }), h("circle", { key: "i", r: r * 0.72, fill: DARK })];
        if (fam === "etherCON") kids.push(h("rect", { key: "p", x: -r * 0.42, y: -r * 0.32, width: r * 0.84, height: r * 0.62, rx: 0.02, fill: "#050608", stroke: "#4b525d", strokeWidth: 0.02 }), h("rect", { key: "n", x: -r * 0.16, y: r * 0.18, width: r * 0.32, height: r * 0.12, fill: "#4b525d" }));
        else if (fam === "XLR 3") kids.push(...pins([[-r * 0.3, -r * 0.18], [r * 0.3, -r * 0.18], [0, r * 0.32]]));
        else kids.push(...pins([[-r * 0.4, -r * 0.05], [-r * 0.2, -r * 0.35], [r * 0.2, -r * 0.35], [r * 0.4, -r * 0.05], [0, r * 0.3]], r * 0.08));
        if (!male) kids.push(h("rect", { key: "l", x: -r * 0.16, y: -r * 1.02, width: r * 0.32, height: r * 0.2, fill: METAL }));
        return F2(...kids);
      }
      case "RJ45":
        return F2(
          h("rect", { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.03, fill: "#0a0c0f", stroke: "#8b939e", strokeWidth: 0.03 }),
          h("rect", { x: -w * 0.18, y: hh * 0.22, width: w * 0.36, height: hh * 0.22, fill: "#2b3038" }),
          h("circle", { cx: -w * 0.36, cy: -hh * 0.36, r: 0.035, fill: "#36d27a" }),
          h("circle", { cx: w * 0.36, cy: -hh * 0.36, r: 0.035, fill: "#f0b43c" })
        );
      case "opticalCON DUO":
      case "opticalCON QUAD":
      case "SMPTE 311":
        return F2(
          h("circle", { r, fill: SHELL, stroke: fam === "SMPTE 311" ? "#b8bec7" : "#4e6a8f", strokeWidth: 0.06 }),
          h("circle", { r: r * 0.6, fill: DARK }),
          ...fam === "SMPTE 311" ? [h("circle", { key: "k", cy: -r * 0.78, r: r * 0.09, fill: "#e5484d" }), ...pins([[-r * 0.25, 0], [r * 0.25, 0], [0, r * 0.3], [0, -r * 0.3]], r * 0.07)] : (fam === "opticalCON QUAD" ? [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] : [[-0.22, 0], [0.22, 0]]).map(([x2, y], i) => h("circle", { key: i, cx: x2 * r, cy: y * r, r: r * 0.1, fill: "#5fd0c8" }))
        );
      case "LC":
      case "SC":
      case "MPO":
        return F2(
          h("rect", { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.02, fill: "#202630", stroke: "#5fd0c8", strokeWidth: 0.025 }),
          ...fam === "MPO" ? [h("rect", { key: "m", x: -w * 0.3, y: -hh * 0.15, width: w * 0.6, height: hh * 0.3, fill: "#5fd0c8", opacity: 0.6 })] : [-1, 1].map((s) => h("rect", { key: s, x: s * w * 0.24 - w * 0.17, y: -hh * 0.3, width: w * 0.34, height: hh * 0.6, fill: fam === "SC" ? "#3b82f6" : "#5fd0c8", opacity: 0.75 }))
        );
      case "ST":
        return F2(h("circle", { r, fill: METAL, stroke: "#7d848f", strokeWidth: 0.02 }), h("circle", { r: r * 0.4, fill: "#5fd0c8" }));
      case "HDMI":
      case "DisplayPort":
      case "USB": {
        const d = fam === "HDMI" ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh * 0.1}L${w * 0.36},${hh / 2}H${-w * 0.36}L${-w / 2},${hh * 0.1}Z` : fam === "DisplayPort" ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w * 0.36}L${-w / 2},${hh * 0.2}Z` : `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w / 2}Z`;
        return F2(h("path", { d, fill: "#0a0c0f", stroke: METAL, strokeWidth: 0.03 }), h("rect", { x: -w * 0.32, y: -hh * 0.12, width: w * 0.64, height: hh * 0.24, fill: "#3a404a" }));
      }
      case "D-sub":
        return F2(
          h("path", { d: `M${-w / 2},${-hh / 2}H${w / 2}L${w * 0.42},${hh / 2}H${-w * 0.42}Z`, fill: METAL, stroke: "#7d848f", strokeWidth: 0.02 }),
          ...[-1, 1].map((s) => h("circle", { key: s, cx: s * w * 0.62, r: 0.07, fill: METAL, stroke: "#7d848f", strokeWidth: 0.02 })),
          ...Array.from({ length: 9 }, (_, i) => h("circle", { key: "p" + i, cx: -w * 0.32 + i % 5 * w * 0.16 + (i > 4 ? w * 0.08 : 0), cy: i > 4 ? hh * 0.12 : -hh * 0.14, r: 0.03, fill: "#050608" }))
        );
      case "Multipin":
      case "Socapex":
        return F2(
          h("circle", { r, fill: METAL, stroke: "#7d848f", strokeWidth: 0.04 }),
          h("circle", { r: r * 0.74, fill: "#1b1f25" }),
          ...Array.from({ length: fam === "Socapex" ? 19 : 12 }, (_, i, A3) => {
            const ring = i < 6 ? 0.25 : 0.52;
            const n = i < 6 ? 6 : A3.length - 6;
            const k = i < 6 ? i : i - 6;
            const a = k / n * Math.PI * 2;
            return h("circle", { key: i, cx: Math.cos(a) * r * ring, cy: Math.sin(a) * r * ring, r: r * 0.06, fill: male ? GOLD : "#050608" });
          })
        );
      case "powerCON":
      case "powerCON TRUE1": {
        const ring = fam === "powerCON TRUE1" ? "#f5d547" : dir === "in" ? "#2f6fd6" : "#a7aeb8";
        return F2(h("circle", { r, fill: SHELL, stroke: ring, strokeWidth: r * 0.14 }), h("circle", { r: r * 0.55, fill: DARK }), h("rect", { x: -r * 0.08, y: -r * 0.55, width: r * 0.16, height: r * 0.32, fill: ring }));
      }
      case "IEC C13":
      case "IEC C14":
      case "Edison":
        return F2(
          h("path", { d: fam === "Edison" ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w / 2}Z` : `M${-w / 2},${-hh / 2}H${w / 2}V${hh * 0.1}L${w * 0.3},${hh / 2}H${-w * 0.3}L${-w / 2},${hh * 0.1}Z`, fill: "#0c0e11", stroke: "#5b626d", strokeWidth: 0.03 }),
          ...fam === "Edison" ? [[-0.2, -0.08], [0.2, -0.08]].map(([x2, y], i) => h("rect", { key: i, x: x2 * w - 0.03, y: y * hh - 0.1, width: 0.06, height: 0.2, fill: "#050608", stroke: "#3a404a", strokeWidth: 0.01 })).concat(h("circle", { key: "g", cy: hh * 0.25, r: 0.07, fill: "#050608" })) : [[-0.25, 0], [0, -0.2], [0.25, 0]].map(([x2, y], i) => h("rect", { key: i, x: x2 * w - 0.035, y: y * hh - 0.08, width: 0.07, height: 0.16, fill: fam === "IEC C14" ? METAL : "#050608" }))
        );
      case "Camlock":
        return F2(h("circle", { r, fill: "#e1b12c", stroke: "#7d848f", strokeWidth: 0.04 }), h("circle", { r: r * 0.4, fill: METAL }));
      default:
        return F2(h("rect", { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.06, fill: SHELL, stroke: EDGE, strokeWidth: 0.03 }), h("text", { y: 0.06, textAnchor: "middle", className: "grf-q" }, "?"));
    }
  }
  function useFace(rack, side) {
    const f = useFile();
    return useMemo(() => {
      const face = P().rackFace(f, rack, side, (d) => eng_exports.racks.span(f, d));
      const W = P().RACK_W_IN;
      const L = P().LANE_IN;
      const floorY = face.H + P().FLOOR_IN - 0.35;
      const idx = eng_exports.model.cableIndex(f);
      const seen = /* @__PURE__ */ new Set();
      const cables = [];
      for (const [pid] of face.jacks) for (const c of idx.get(pid) ?? []) if (!seen.has(c.id)) {
        seen.add(c.id);
        cables.push(c);
      }
      return { f, face, W, L, floorY, cables, idx, left: -L / 2, right: W + L / 2 };
    }, [f, rack.id, rack.ru, side]);
  }
  function cableShapes(F0, mode, anim, now3) {
    const { f, face, floorY, cables, left, right, W } = F0;
    const lanes = { left: 0, right: 0 };
    const out = [];
    const ordered = [...cables].sort((a, b) => (eng_exports.wiring.lengthFt(a) ?? 0) - (eng_exports.wiring.lengthFt(b) ?? 0));
    for (const c of ordered) {
      const d = eng_exports.wiring.describe(f, c);
      const ja = face.jacks.get(c.source_port_id);
      const jb = face.jacks.get(c.destination_port_id);
      const sig = eng_exports.ports.SIGNAL_BY_ID[d.signal] ?? eng_exports.ports.SIGNAL_BY_ID.UNASSIGNED;
      const dia = P().cableDiameter(d.spec, d.connA || d.connB, d.signal);
      const lengthIn = d.ft != null ? d.ft * 12 : null;
      const base = { c, d, sig, dia, ja, jb, color: sig.color, boot: d.color && !/^#?f{6}$/i.test(d.color) ? d.color : sig.color };
      if (ja && jb) {
        const a = { x: ja.ax, y: ja.ay };
        const b = { x: jb.ax, y: jb.ay };
        if (mode === "tidy") {
          const r = P().dress(a, b, { aBottom: ja.unit.y + ja.unit.h, bBottom: jb.unit.y + jb.unit.h, left, right, lane: 0 });
          const lane = r.side ? lanes[r.side]++ : 0;
          const r2 = lane ? P().dress(a, b, { aBottom: ja.unit.y + ja.unit.h, bBottom: jb.unit.y + jb.unit.h, left, right, lane, pitch: Math.max(0.22, dia + 0.06) }) : r;
          const pts = P().roundCorners(r2.pts, 0.3);
          out.push({ ...base, kind: "both", pts, mid: P().pointAt(pts, P().polyLength(pts) / 2), short: lengthIn != null && lengthIn < P().polyLength(r2.pts) - 0.01, need: P().polyLength(r2.pts) });
        } else {
          const t0 = anim.get(c.id);
          const t = t0 != null ? now3 - t0 : Infinity;
          const sway = t < 1100 ? 0.07 * Math.exp(-t / 300) * Math.sin(t / 75) : 0;
          const r = P().hang(a, b, lengthIn, { floorY, sway });
          out.push({ ...base, kind: "both", pts: r.pts, coilIn: r.coilIn, short: r.short, onFloor: r.onFloor, need: r.chord, mid: P().pointAt(r.pts, P().polyLength(r.pts) / 2) });
        }
      } else {
        const j = ja ?? jb;
        const farId = ja ? c.destination_port_id : c.source_port_id;
        const farDev = eng_exports.model.deviceOfPort(f, farId);
        const sameRack = farDev?.rack?.rackId === j.unit.device.rack.rackId;
        const goLeft = j.ax < W / 2;
        const exit = { x: goLeft ? left : right, y: floorY + 0.25 };
        const a = { x: j.ax, y: j.ay };
        const pts = mode === "tidy" ? P().roundCorners([a, { x: a.x, y: Math.max(a.y + 0.25, j.unit.y + j.unit.h - 0.12) }, { x: exit.x, y: Math.max(a.y + 0.25, j.unit.y + j.unit.h - 0.12) }, exit], 0.3) : P().hang(a, exit, null, { floorY: floorY + 0.25 }).pts;
        if (!ja) pts.reverse();
        out.push({ ...base, kind: sameRack ? "wrap" : "tail", pts, exit, farId, farText: sameRack ? `other face: ${eng_exports.model.portName(f, farId)}` : eng_exports.model.portLocation(f, farId) });
      }
    }
    return out;
  }
  function RackFace({ rack, side, sel, setSel, mode, focusPort, focusCable, Aside }) {
    const F0 = useFace(rack, side);
    const { f, face, W, L, floorY, idx } = F0;
    const [zoom, setZoom0] = useState(pref("zoom", "32"));
    const setZoom = (v) => {
      setZoom0(v);
      savePref("zoom", v);
    };
    const [show, setShow0] = useState(() => ({ labels: pref("labels", "1") === "1", lengths: pref("lengths", "0") === "1", faces: pref("faces", "1") === "1" }));
    const setShow = (k, v) => {
      setShow0((s) => ({ ...s, [k]: v }));
      savePref(k, v ? "1" : "0");
    };
    const [signal, setSignal] = useState("");
    const [arrange, setArrange] = useState(false);
    const [selPort, setSelPort] = useState(focusPort || null);
    const [hover, setHover] = useState(null);
    const [pair, setPair] = useState(null);
    const [, setTick] = useState(0);
    const anim = useRef(/* @__PURE__ */ new Map()).current;
    const keys = useRef(/* @__PURE__ */ new Map()).current;
    const drag = useRef(null);
    const svg = useRef(null);
    const raf = useRef(0);
    const S = +zoom;
    useEffect(() => {
      if (focusPort) setSelPort(focusPort);
    }, [focusPort]);
    const now3 = performance.now();
    if (!reduceMotion()) {
      for (const c of F0.cables) {
        const k = `${c.source_port_id}|${c.destination_port_id}|${c.length_feet}`;
        const was = keys.get(c.id);
        if (was !== void 0 && was !== k) anim.set(c.id, now3);
        if (was === void 0 && keys.size && keys.has("_ready")) anim.set(c.id, now3);
        keys.set(c.id, k);
      }
      keys.set("_ready", 1);
    }
    const animating = [...anim.values()].some((t) => now3 - t < 1100);
    useEffect(() => {
      if (!animating) return void 0;
      const id = requestAnimationFrame(() => setTick((t) => t + 1));
      return () => cancelAnimationFrame(id);
    });
    const shapes = useMemo(() => cableShapes(F0, mode, anim, now3), [F0, mode, animating ? now3 : 0]);
    const lit = useMemo(() => {
      const target = hover ?? (focusCable ? { kind: "cable", id: focusCable } : null);
      if (!target) return null;
      const start = target.kind === "cable" ? { cableId: target.id } : { portId: target.id };
      const cs = /* @__PURE__ */ new Set();
      const ps = /* @__PURE__ */ new Set();
      let text = "";
      let off = 0;
      for (const dir of ["down", "up"]) {
        const t = eng_exports.trace.trace(f, start, { dir });
        for (const p of t.paths) {
          for (const s of p.segments) {
            if (s.type === "cable") cs.add(s.cable.id);
            ps.add(s.from);
            ps.add(s.to);
          }
        }
        const best = t.paths.sort((a, b) => b.segments.length - a.segments.length)[0];
        if (best && dir === "down") text = eng_exports.trace.pathText(f, best, start.portId).join(" \u2192 ");
      }
      if (target.kind === "port") ps.add(target.id);
      if (target.kind === "cable") cs.add(target.id);
      for (const id of cs) if (!shapes.some((s) => s.c.id === id)) off++;
      return { cs, ps, text, off };
    }, [hover, focusCable, f, shapes]);
    const toIn = (e) => {
      const el = svg.current;
      const m = el?.querySelector(".grf-root")?.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      const pt = el.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const r = pt.matrixTransform(m.inverse());
      return { x: r.x, y: r.y };
    };
    const loop = () => {
      const d = drag.current;
      if (!d?.active) return;
      if (d.rope) {
        P().stepRope(d.rope, d.fixed, d.end, { floorY: floorY + 0.25, minX: -L, maxX: W + L, dt: 1 / 60 });
        P().stepRope(d.rope, d.fixed, d.end, { floorY: floorY + 0.25, minX: -L, maxX: W + L, dt: 1 / 60 });
      }
      setTick((t) => t + 1);
      raf.current = requestAnimationFrame(loop);
    };
    const begin = (e, portId) => {
      if (e.button != null && e.button !== 0) return;
      e.stopPropagation();
      const j = face.jacks.get(portId);
      const busy = idx.get(portId) ?? [];
      const cable = busy[0] ?? null;
      drag.current = { portId, x0: e.clientX, y0: e.clientY, active: false, cable, jack: j };
      try {
        svg.current.setPointerCapture(e.pointerId);
      } catch {
      }
    };
    const activate = (d, at) => {
      d.active = true;
      if (arrange) {
        d.kind = "arrange";
        return;
      }
      const fileNow = getFile();
      let fixedPort = d.portId;
      let L0 = null;
      if (d.cable) {
        d.kind = "move";
        fixedPort = d.cable.source_port_id === d.portId ? d.cable.destination_port_id : d.cable.source_port_id;
        d.endKey = d.cable.source_port_id === d.portId ? "from" : "to";
        const lf = eng_exports.wiring.lengthFt(d.cable);
        L0 = lf != null ? lf * 12 : null;
      } else d.kind = "new";
      d.fixedPort = fixedPort;
      const fj = face.jacks.get(fixedPort);
      const sh = shapes.find((s) => s.c.id === d.cable?.id);
      d.fixed = fj ? { x: fj.ax, y: fj.ay } : sh?.exit ? { ...sh.exit } : { x: d.jack.ax, y: d.jack.ay };
      d.lengthIn = L0;
      const cand = [...face.jacks.keys()];
      d.land = P().landing(fileNow, fixedPort, cand, eng_exports.wiring.checkConnection, { ignoreCableId: d.cable?.id ?? null });
      const dd = Math.hypot(at.x - d.fixed.x, at.y - d.fixed.y);
      d.ropeL = L0 ?? dd * 1.15 + 5;
      d.end = { ...at };
      d.rope = P().makeRope(d.fixed, d.end, d.ropeL, 20);
      raf.current = requestAnimationFrame(loop);
    };
    const move = (e) => {
      const d = drag.current;
      if (!d) return;
      if (!d.active && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return;
      const at = toIn(e);
      if (!d.active) activate(d, at);
      if (d.kind === "arrange") {
        d.end = at;
        setTick((t) => t + 1);
        return;
      }
      let snap = null;
      let best = 0.75;
      for (const [pid, st] of d.land) {
        if (st.state === "bad") continue;
        const j = face.jacks.get(pid);
        const dd = Math.hypot(j.ax - at.x, j.ay - at.y);
        if (dd < best) {
          best = dd;
          snap = pid;
        }
      }
      let want = snap ? { x: face.jacks.get(snap).ax, y: face.jacks.get(snap).ay } : at;
      if (d.lengthIn == null) d.ropeL = Math.max(d.ropeL, Math.hypot(want.x - d.fixed.x, want.y - d.fixed.y) * 1.12 + 3);
      const rr = P().reach(d.fixed, want, d.lengthIn ?? Infinity);
      d.tooFar = rr.limited;
      if (rr.limited) snap = null;
      d.snap = snap;
      d.end = { x: rr.x, y: rr.y };
      if (d.rope && d.lengthIn == null) d.rope.seg = d.ropeL / d.rope.n;
    };
    const end = (e) => {
      const d = drag.current;
      drag.current = null;
      cancelAnimationFrame(raf.current);
      if (!d) return;
      if (!d.active) {
        setSelPort(d.portId);
        return;
      }
      if (d.kind === "arrange") {
        const j = d.jack;
        const u = j.unit;
        const x2 = Math.min(P().RACK_W_IN - P().RAIL_IN - j.w / 2, Math.max(P().RAIL_IN + j.w / 2, d.end.x));
        const y = Math.min(u.h - j.h / 2, Math.max(j.h / 2, d.end.y - u.y));
        commit(`Move jack ${eng_exports.model.portName(f, d.portId)}`, (x0) => P().setJack(x0, d.portId, { px: x2, py: y }), ["racks", "binder"]);
        setTick((t) => t + 1);
        return;
      }
      if (!d.snap) {
        if (d.tooFar) toast(`That cable is ${fmtLen(d.lengthIn / 12)}: it does not reach.`, true);
        setTick((t) => t + 1);
        return;
      }
      const st = d.land.get(d.snap);
      if (d.kind === "new") {
        const ja = face.jacks.get(d.fixedPort);
        const jb = face.jacks.get(d.snap);
        const run = Math.hypot(jb.ax - ja.ax, jb.ay - ja.ay);
        const pa = f.ports[d.fixedPort];
        const pb = f.ports[d.snap];
        const sig = eng_exports.ports.portSignal(pa) !== "UNASSIGNED" ? eng_exports.ports.portSignal(pa) : eng_exports.ports.portSignal(pb);
        setPair({ from: d.fixedPort, to: d.snap, initial: { lengthM: String(P().suggestLengthM(run)), spec: P().suggestSpec(pa.connector, pb.connector, sig, `${pa.label} ${pb.label}`) } });
      } else {
        const r = commit(`Re-patch ${d.cable.cable_tag} to ${eng_exports.model.portName(f, d.snap)}`, (x2) => eng_exports.wiring.updateConnection(x2, d.cable.id, { [d.endKey]: d.snap }), ["signal", "racks", "binder"]);
        if (r.ok && r.result?.error) toast(r.result.error, true);
        else if (r.ok) toast(`${d.cable.cable_tag} moved to ${eng_exports.model.portName(getFile(), d.snap)}.${st?.state === "warn" ? " " + st.why : ""}`, st?.state === "warn");
      }
      setTick((t) => t + 1);
    };
    useEffect(() => {
      const k = (e) => {
        if (e.key === "Escape" && drag.current) {
          drag.current = null;
          cancelAnimationFrame(raf.current);
          setTick((t) => t + 1);
        }
      };
      window.addEventListener("keydown", k);
      return () => {
        window.removeEventListener("keydown", k);
        cancelAnimationFrame(raf.current);
      };
    }, []);
    const totalW = ML + L + W + L + 0.35;
    const totalH = MT + face.H + P().FLOOR_IN + MB;
    const dg = drag.current?.active ? drag.current : null;
    const sigs = new Set(shapes.map((s) => s.d.signal));
    const vis = (s) => !signal || s.d.signal === signal;
    const isLit = (s) => !lit || lit.cs.has(s.c.id);
    const tapeOf = (p) => p?.tape ? P().TAPE_BY_ID[p.tape] : null;
    const units = face.units.map((u) => {
      const d = u.device;
      const isPanel2 = !!d.eng?.panelId;
      return h(
        "g",
        { key: d.id, className: "grf-unit", "data-sel": sel === d.id || void 0, "data-back": u.seenFromBack || void 0, onClick: () => {
          setSel(d.id);
          setSelPort(null);
        } },
        h("rect", { x: 0.02, y: u.y + 0.015, width: W - 0.04, height: u.h - 0.03, rx: 0.05, className: isPanel2 ? "grf-plate grf-panelplate" : "grf-plate" }),
        ...[0.31, W - 0.31].flatMap((x2) => (u.n > 1 ? [0.33, u.h - 0.33] : [u.h / 2]).map((y) => h("circle", { key: `${x2}${y}`, cx: x2, cy: u.y + y, r: 0.11, className: "grf-screw" }))),
        h("text", { x: 0.62, y: u.y + 0.27, className: "grf-name" }, d.label),
        h("text", { x: W - 0.62, y: u.y + 0.27, className: "grf-sub", textAnchor: "end" }, u.seenFromBack ? `${eng_exports.model.profileOf(f, d)?.name ?? ""} \xB7 mounted ${u.mount}` : eng_exports.model.profileOf(f, d)?.name ?? "")
      );
    });
    const jacks = [...face.jacks.values()].map((j) => {
      const p = j.port;
      const busy = idx.has(p.id);
      const st = dg?.land?.get(p.id);
      const tape = tapeOf(p);
      const spot = selPort === p.id;
      const dim = lit && !lit.ps.has(p.id);
      const pos = dg?.kind === "arrange" && dg.portId === p.id ? dg.end : { x: j.ax, y: j.ay };
      return h(
        "g",
        { key: p.id, className: "grf-jack", transform: `translate(${pos.x},${pos.y})`, "data-land": st?.state, "data-busy": busy || void 0, "data-spot": spot || void 0, "data-dim": dim || void 0, pointerEvents: "none" },
        st && h("circle", { r: Math.max(j.w, j.h) / 2 + 0.16, className: "grf-halo" }),
        h(Glyph, { fam: j.family, w: j.w, hh: j.h, dir: p.dir }),
        tape && h("rect", { x: -j.w / 2, y: j.h / 2 + 0.05, width: j.w, height: 0.1, rx: 0.02, fill: tape.hex, className: "grf-tape" }),
        show.faces && h("text", { y: -j.h / 2 - 0.06, textAnchor: "middle", className: "grf-jl" }, p.label.length > 10 ? p.label.slice(0, 9) + "\u2026" : p.label),
        spot && h("circle", { r: Math.max(j.w, j.h) / 2 + 0.22, className: "grf-spot" })
      );
    });
    const hits = [...face.jacks.values()].map((j) => {
      const p = j.port;
      const busy = idx.has(p.id);
      const tape = tapeOf(p);
      return h(
        "circle",
        {
          key: p.id,
          cx: j.ax,
          cy: j.ay,
          r: Math.max(j.w, j.h) / 2 + 0.06,
          className: "grf-jackhit",
          "data-busy": busy || void 0,
          role: "button",
          tabIndex: 0,
          "aria-label": `${j.unit.device.label} jack ${p.label}`,
          onPointerDown: (e) => begin(e, p.id),
          onPointerEnter: () => !drag.current && setHover({ kind: busy ? "cable" : "port", id: busy ? idx.get(p.id)[0].id : p.id }),
          onPointerLeave: () => setHover(null),
          onKeyDown: (e) => e.key === "Enter" && setSelPort(p.id)
        },
        h("title", null, `${p.label} \xB7 ${p.dir} \xB7 ${p.connector} \xB7 ${eng_exports.ports.SIGNAL_BY_ID[eng_exports.ports.portSignal(p)]?.name ?? ""}${tape ? ` \xB7 ${tape.name} tape` : ""}${busy ? " \xB7 drag the plug to re-patch" : " \xB7 drag to connect"}`)
      );
    });
    const bodies = [];
    const plugs = [];
    const flags = [];
    const flagBoxes = [];
    const flagAt = (x2, y, w) => {
      let yy = y;
      for (let k = 0; k < 12 && flagBoxes.some((b) => Math.abs(b.x - x2) < (b.w + w) / 2 && Math.abs(b.y - yy) < 0.3); k++) yy += 0.32;
      flagBoxes.push({ x: x2, y: yy, w });
      return yy;
    };
    for (const s of shapes) {
      if (!vis(s)) continue;
      if (dg?.kind === "move" && dg.cable?.id === s.c.id) continue;
      const on = isLit(s);
      const path2 = P().smoothPath(s.pts);
      const fade = lit && !on;
      bodies.push(h(
        "g",
        {
          key: s.c.id,
          className: "grf-cable",
          "data-kind": s.kind,
          "data-lit": lit && on ? "1" : void 0,
          "data-dim": fade || void 0,
          "data-short": s.short || void 0,
          role: "button",
          tabIndex: 0,
          "aria-label": `${s.c.cable_tag} ${s.d.from} to ${s.d.to}`,
          onPointerEnter: () => !drag.current && setHover({ kind: "cable", id: s.c.id }),
          onPointerLeave: () => setHover(null),
          onClick: () => openTrace({ cableId: s.c.id })
        },
        h("path", { d: path2, className: "grf-hit", strokeWidth: Math.max(0.35, s.dia * 2) }),
        h("path", { d: path2, className: "grf-out", strokeWidth: s.dia + 0.07 }),
        h("path", { d: path2, className: "grf-body", stroke: s.color, strokeWidth: s.dia }),
        h("path", { d: path2, className: "grf-sheen", strokeWidth: s.dia * 0.28, strokeDasharray: s.sig.dash ? s.sig.dash.split(" ").map((v) => +v * 0.06).join(" ") : void 0 }),
        s.short && h("path", { d: path2, className: "grf-shortline", strokeWidth: s.dia * 0.5 }),
        s.coilIn > 0 && h(Coil, { pts: s.pts, dia: s.dia, color: s.color, coilIn: s.coilIn }),
        h("title", null, `${s.c.cable_tag} \xB7 ${s.d.from} \u2192 ${s.d.to} \xB7 ${s.d.spec || "no type"} \xB7 ${s.d.ft != null ? fmtLen(s.d.ft) : "no length"}${s.short ? " \xB7 TOO SHORT for this run" : ""}${s.coilIn ? ` \xB7 ${fmtLen(s.coilIn / 12)} coiled` : ""}`)
      ));
      const ends = s.kind === "both" ? [[s.ja, 0], [s.jb, 1]] : [[s.ja ?? s.jb, s.ja ? 0 : 1]];
      for (const [j, which] of ends) {
        const pts = which === 0 ? s.pts : [...s.pts].reverse();
        const t = P().pointAt(pts, 0.55);
        const r = Math.max(j.w, j.h) / 2;
        plugs.push(h(
          "g",
          { key: s.c.id + which, className: "grf-plug", "data-dim": fade || void 0, pointerEvents: "none" },
          h("line", { x1: j.ax, y1: j.ay, x2: t.x, y2: t.y, stroke: s.boot, strokeWidth: Math.max(s.dia * 1.9, 0.22), strokeLinecap: "round", className: "grf-boot" }),
          /RJ45|LC|SC|MPO|HDMI|DisplayPort|USB|IEC|Edison|D-sub/.test(j.family) ? h("rect", { x: j.ax - j.w * 0.52, y: j.ay - j.h * 0.52, width: j.w * 1.04, height: j.h * 1.04, rx: 0.05, className: "grf-shell", stroke: s.boot }) : h("circle", { cx: j.ax, cy: j.ay, r: r * 0.96, className: "grf-shell", stroke: s.boot }),
          h("circle", { cx: j.ax, cy: j.ay, r: Math.min(0.12, r * 0.3), fill: s.boot, opacity: 0.85 })
        ));
        if (show.labels || lit && on) {
          const at = P().pointAt(pts, Math.min(1.25, P().polyLength(pts) * 0.3));
          const txt = s.c.cable_tag;
          const w = txt.length * 0.105 + 0.18;
          const y = flagAt(at.x + w / 2 + 0.1, at.y, w);
          flags.push(h(
            "g",
            { key: "f" + s.c.id + which, className: "grf-flag", "data-dim": fade || void 0, pointerEvents: "none" },
            h("line", { x1: at.x, y1: at.y, x2: at.x + 0.12, y2: y, className: "grf-flagline" }),
            h("rect", { x: at.x + 0.1, y: y - 0.13, width: w, height: 0.26, rx: 0.03 }),
            h("text", { x: at.x + 0.1 + w / 2, y: y + 0.07, textAnchor: "middle" }, txt)
          ));
        }
      }
      if (s.kind !== "both") {
        const txt = `${s.c.cable_tag} \u2192 ${s.farText}`;
        flags.push(h("text", { key: "x" + s.c.id, x: s.exit.x, y: flagAt(s.exit.x, s.exit.y + 0.45, txt.length * 0.1), className: "grf-exit", textAnchor: s.exit.x < W / 2 ? "start" : "end", "data-dim": lit && !on || void 0 }, txt));
      }
      if (show.lengths && s.kind === "both") {
        const txt = s.d.ft != null ? `${s.d.m} m` : "length?";
        flags.push(h("text", { key: "l" + s.c.id, x: s.mid.x, y: s.mid.y + s.dia + 0.25, className: "grf-len", textAnchor: "middle", "data-short": s.short || void 0 }, s.short ? `${txt} \xB7 too short` : txt));
      }
    }
    let rope = null;
    if (dg && dg.kind !== "arrange" && dg.rope) {
      const pts = dg.rope.pts;
      const pa = f.ports[dg.fixedPort];
      const sig = eng_exports.ports.SIGNAL_BY_ID[eng_exports.ports.portSignal(pa)] ?? eng_exports.ports.SIGNAL_BY_ID.UNASSIGNED;
      const dia = dg.cable ? P().cableDiameter(dg.cable.cable_type_model, pa?.connector, sig.id) : P().glyphOf(pa?.connector).dia;
      const path2 = P().smoothPath(pts);
      rope = h(
        "g",
        { className: "grf-rope", "data-far": dg.tooFar || void 0, pointerEvents: "none" },
        h("path", { d: path2, className: "grf-out", strokeWidth: dia + 0.07 }),
        h("path", { d: path2, className: "grf-body", stroke: sig.color, strokeWidth: dia }),
        h("path", { d: path2, className: "grf-sheen", strokeWidth: dia * 0.28 }),
        h("circle", { cx: dg.end.x, cy: dg.end.y, r: 0.3, className: "grf-shell", stroke: sig.color }),
        dg.tooFar && h("text", { x: dg.end.x + 0.4, y: dg.end.y, className: "grf-exit" }, `${fmtLen(dg.lengthIn / 12)}: will not reach`)
      );
    }
    const lanes = [-L, W].map((x2, i) => h(
      "g",
      { key: i, className: "grf-lane" },
      h("rect", { x: x2, y: 0, width: L, height: face.H + P().FLOOR_IN - 0.2, rx: 0.08 }),
      Array.from({ length: rack.ru }, (_, k) => h("line", { key: k, x1: x2 + 0.25, x2: x2 + L - 0.25, y1: k * P().RU_IN + 0.875, y2: k * P().RU_IN + 0.875 }))
    ));
    const selP = selPort ? f.ports[selPort] : null;
    return h(
      "div",
      { className: "grf-wrap" },
      h(
        "div",
        null,
        h(
          "div",
          { className: "glp-row gle-tools" },
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: show.labels, onChange: (e) => setShow("labels", e.target.checked) }), " Cable labels"),
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: show.lengths, onChange: (e) => setShow("lengths", e.target.checked) }), " Lengths"),
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: show.faces, onChange: (e) => setShow("faces", e.target.checked) }), " Jack names"),
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: arrange, onChange: (e) => setArrange(e.target.checked) }), " Arrange jacks"),
          h(Select, { value: signal, onChange: setSignal, options: [["", "All signals"], ...eng_exports.ports.SIGNALS.filter((s) => sigs.has(s.id)).map((s) => [s.id, s.name])], "aria-label": "Signal type" }),
          h(Select, { value: zoom, onChange: setZoom, options: ZOOMS, "aria-label": "Zoom" })
        ),
        h("p", { className: "glp-faint grf-hint" }, arrange ? "Drag a jack to where it sits on the real panel. Positions are saved per jack." : lit?.text ? h("span", { className: "grf-path" }, lit.text, lit.off ? ` \xB7 ${lit.off} more cable${lit.off > 1 ? "s" : ""} off this face` : "") : "Drag from a jack to pull a cable to another jack. Drag a plug to re-patch it. Click a jack to name it or tape it. Hover a cable to light its whole path."),
        h(
          "div",
          { className: "gle-canvas grf-canvas" },
          h(
            "svg",
            { ref: svg, className: "grf", "data-lit": lit ? "1" : void 0, viewBox: `0 0 ${totalW} ${totalH}`, width: totalW * S, height: totalH * S, role: "img", "aria-label": `${rack.name} ${side} face with cables`, onPointerMove: move, onPointerUp: end, onPointerCancel: () => {
              drag.current = null;
              cancelAnimationFrame(raf.current);
              setTick((t) => t + 1);
            } },
            h(
              "g",
              { className: "grf-root", transform: `translate(${ML + L},${MT})` },
              h("rect", { x: -L - 0.1, y: -0.2, width: W + 2 * L + 0.2, height: face.H + P().FLOOR_IN + 0.1, rx: 0.15, className: "grf-case" }),
              lanes,
              h("rect", { x: 0, y: 0, width: W, height: face.H, className: "grf-bay" }),
              Array.from({ length: rack.ru }, (_, i) => {
                const u = i + 1;
                const y = face.H - u * P().RU_IN;
                return h("g", { key: u }, h("line", { x1: 0, x2: W, y1: y, y2: y, className: "grf-uline" }), h("text", { x: -L - 0.18, y: y + P().RU_IN * 0.62, className: "grf-un", textAnchor: "end" }, u));
              }),
              h("line", { x1: -L, x2: W + L, y1: floorY + 0.3, y2: floorY + 0.3, className: "grf-floor" }),
              h("text", { x: W / 2, y: floorY + 0.62, className: "grf-sub", textAnchor: "middle" }, `${side === "rear" ? "Rear" : "Front"} of rack \xB7 floor`),
              units,
              jacks,
              bodies,
              plugs,
              flags,
              hits,
              rope
            )
          )
        ),
        h(
          "div",
          { className: "grf-legend" },
          eng_exports.ports.SIGNALS.filter((s) => sigs.has(s.id)).map((s) => h(SignalTag, { key: s.id, id: s.id })),
          shapes.some((s) => s.short) && h("span", { className: "glp-bad" }, `${shapes.filter((s) => s.short).length} cable(s) too short for their run`),
          shapes.some((s) => s.coilIn) && h("span", { className: "glp-faint" }, "Loops at the low point are excess length coiled as a service loop.")
        )
      ),
      selP ? h(JackInspector, { port: selP, rack, side, onClose: () => setSelPort(null), onGo: setSelPort }) : Aside,
      pair && h(Modal, { title: "New connection", onClose: () => setPair(null) }, h(ConnectForm2, { from: pair.from, to: pair.to, initial: pair.initial, onDone: () => setPair(null) }))
    );
  }
  function Coil({ pts, dia, color, coilIn }) {
    let lo = pts[0];
    for (const p of pts) if (p.y > lo.y) lo = p;
    const loops = Math.min(4, 1 + Math.floor(coilIn / 24));
    return h(
      "g",
      { className: "grf-coil" },
      Array.from({ length: loops }, (_, i) => h("ellipse", { key: i, cx: lo.x + (i - (loops - 1) / 2) * 0.16, cy: lo.y - 0.32, rx: 0.75, ry: 0.36, fill: "none", stroke: color, strokeWidth: dia, className: "grf-coilring" })),
      h("rect", { x: lo.x - 0.1, y: lo.y - 0.75, width: 0.2, height: 0.86, rx: 0.04, className: "grf-velcro" }),
      h("text", { x: lo.x + 0.95, y: lo.y - 0.25, className: "grf-sub" }, `+${eng_exports.model.ftToM(coilIn / 12)} m coiled`)
    );
  }
  function JackInspector({ port, rack, side, onClose, onGo }) {
    const f = useFile();
    const dev = f.devices[port.deviceId];
    const cs = eng_exports.model.cableIndex(f).get(port.id) ?? [];
    const tape = port.tape ? P().TAPE_BY_ID[port.tape] : null;
    const act2 = (label2, patch) => {
      const r = commit(label2, (x2) => P().setJack(x2, port.id, patch), ["racks", "signal", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
    };
    const mount = dev?.rack?.side ?? "front";
    const flip = side === "rear" ? "front" : "rear";
    const goFar = (farId) => {
      const fd = eng_exports.model.deviceOfPort(f, farId);
      const fp = f.ports[farId];
      if (fd?.rack?.rackId === rack.id && eng_exports.cablephys.jackSide(f, fp) === side) return onGo(farId);
      if (fd?.rack?.rackId) location.hash = q("rack", { r: fd.rack.rackId, tab: eng_exports.cablephys.jackSide(f, fp), p: farId });
      else openTrace({ portId: farId });
    };
    return h(
      "aside",
      { className: "glp-panel gle-insp grf-insp" },
      h("div", { className: "glp-row" }, h("div", { className: "glp-cap" }, "Jack"), h("span", { className: "glp-sp" }), h(Btn, { small: true, onClick: onClose, "aria-label": "Close jack" }, "\xD7")),
      h("div", { className: "glp-faint" }, `${dev?.label ?? "?"} \xB7 ${port.dir} \xB7 ${port.connector}`),
      h("label", { className: "glp-f" }, "Name", h("input", { key: port.id + port.label, defaultValue: port.label, "aria-label": "Jack name", onBlur: (e) => e.target.value.trim() && e.target.value.trim() !== port.label && act2("Rename jack", { label: e.target.value }), onKeyDown: (e) => e.key === "Enter" && e.target.blur() })),
      h(
        "div",
        { className: "glp-f" },
        "Tape",
        h(
          "div",
          { className: "grf-tapes", role: "radiogroup", "aria-label": "Tape colour" },
          h("button", { type: "button", className: "grf-swatch", "data-none": true, role: "radio", "aria-checked": !tape, title: "No tape", onClick: () => act2("Remove tape", { tape: null }) }, "\u2205"),
          P().TAPES.map((t) => h("button", { key: t.id, type: "button", className: "grf-swatch", role: "radio", "aria-checked": port.tape === t.id, "aria-label": `${t.name} tape`, title: t.name, style: { background: t.hex }, onClick: () => act2(`${t.name} tape on ${port.label}`, { tape: t.id }) }))
        )
      ),
      h("label", { className: "glp-f" }, "Signal", h(Select, { value: eng_exports.ports.portSignal(port), onChange: (v) => act2("Jack signal", { signal: v }), options: eng_exports.ports.SIGNALS.map((s) => [s.id, s.name]) })),
      h("label", { className: "glp-f" }, "Connector", h(Select, { value: eng_exports.ports.normConnector(port.connector) || "Custom", onChange: (v) => act2("Jack connector", { connector: v }), options: eng_exports.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
      h("div", { className: "glp-cap" }, cs.length ? "Connected to" : "Not connected"),
      cs.length ? h("ul", { className: "gle-list" }, cs.map((c) => {
        const far = c.source_port_id === port.id ? c.destination_port_id : c.source_port_id;
        return h(
          "li",
          { key: c.id },
          h("b", null, c.cable_tag),
          " ",
          eng_exports.model.portLocation(f, far),
          h("div", { className: "glp-faint" }, `${c.cable_type_model || "no type"} \xB7 ${eng_exports.wiring.lengthFt(c) != null ? fmtLen(eng_exports.wiring.lengthFt(c)) : "no length"}`),
          h("div", { className: "glp-row" }, h(Btn, { small: true, onClick: () => goFar(far) }, "Go to far end"), h(Btn, { small: true, onClick: () => openTrace({ cableId: c.id }) }, "Trace"))
        );
      })) : h("p", { className: "glp-faint" }, "Drag from this jack to another one to add a cable."),
      h(
        "div",
        { className: "glp-row" },
        h(Btn, { small: true, onClick: () => act2(`Move ${port.label} to the rack ${flip}`, { face: flip === mount ? "front" : "rear" }) }, `Move jack to the ${flip}`),
        port.px != null && h(Btn, { small: true, onClick: () => act2("Reset jack position", { px: null, py: null }) }, "Reset position")
      )
    );
  }

  // src/production/ui/eng/rack.js
  var TABS = [["overview", "Overview"], ["front", "Front"], ["rear", "Rear"], ["wiring", "Internal wiring"], ["panels", "Patch panels"], ["external", "External"], ["power", "Power"], ["network", "Network"], ["inventory", "Inventory"], ["docs", "Documentation"], ["verify", "Verification"], ["history", "Revisions"]];
  var U = 22;
  function RackIndex() {
    const f = useFile();
    const racks = Object.values(f.racks);
    const [name, setName] = useState("");
    const [ru, setRu] = useState("12");
    const add = () => {
      const r = commit("Add rack", (x2) => eng_exports.racks.createRack(x2, { name, ru: +ru }), ["racks", "binder"]);
      if (r.ok && r.result.error) toast(r.result.error, true);
      else if (r.ok) location.hash = q("rack", { r: r.result.id });
    };
    const tpls = loadTemplates();
    const applyTpl = (t) => {
      const r = commit(`Add rack from template ${t.name}`, (x2) => eng_exports.racks.applyRackTemplate(x2, t), ["racks", "signal", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
      else if (r.ok) location.hash = q("rack", { r: r.result.id });
    };
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Rack engineering"), h("h2", null, `${racks.length} rack${racks.length === 1 ? "" : "s"}`)),
        h("span", { className: "glp-sp" }),
        h("input", { placeholder: "Rack name", value: name, onChange: (e) => setName(e.target.value), style: { width: 160 } }),
        h(Select, { value: ru, onChange: setRu, options: eng_exports.racks.RACK_SIZES.map((n) => [String(n), `${n} RU`]), "aria-label": "Rack height" }),
        h(Btn, { primary: true, onClick: add }, "+ New rack")
      ),
      racks.length ? h("div", { className: "glp-grid" }, racks.map((r) => {
        const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === r.id);
        const cab = eng_exports.wiring.cablesForRack(f, r.id);
        const wt = eng_exports.racks.rackWeight(f, r.id);
        return h(
          "div",
          { key: r.id, className: "glp-card" },
          h("div", { className: "glp-row" }, h("b", null, r.name), h("span", { className: "glp-sp" }), h(Pill, { tone: "info" }, `${r.ru} RU`)),
          h("div", { className: "glp-faint" }, `${devs.length} devices \xB7 ${cab.internal.length} internal \xB7 ${cab.external.length} external \xB7 ${wt.lb} lb${wt.unknown ? ` + ${wt.unknown} unknown` : ""}`),
          h("div", { className: "glp-row" }, h(Link, { to: q("rack", { r: r.id }), className: "glp-btn", "data-primary": true, "data-small": true }, "Open rack"), h(Link, { to: q("rack", { r: r.id, tab: "wiring" }), className: "glp-btn", "data-small": true }, "Wiring"))
        );
      })) : h(Empty, { title: "No racks in this show yet." }, h("p", { className: "glp-dim" }, "Create a rack, or add one from a saved rack template. To try the tools first, open the demo show (a separate show)."), h(DemoButton)),
      tpls.length > 0 && h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Saved rack templates"),
        h("ul", { className: "gle-list" }, tpls.map((t) => h("li", { key: t.id }, h("b", null, t.name), h("span", { className: "glp-faint" }, ` \xB7 ${t.devices.length} devices \xB7 ${t.cables.length} internal cables \xB7 saved ${new Date(t.savedAt).toLocaleDateString()}`), " ", h(Btn, { small: true, onClick: () => applyTpl(t) }, "Add to show"), " ", h(Btn, { small: true, onClick: () => {
          saveTemplates(loadTemplates().filter((x2) => x2.id !== t.id));
          toast("Template removed from your library.");
          location.hash = location.hash;
        } }, "Delete"))))
      )
    );
  }
  var TPL_KEY = "genlock.eng.rackTemplates";
  function loadTemplates() {
    try {
      return JSON.parse(localStorage.getItem(TPL_KEY) || "[]");
    } catch {
      return [];
    }
  }
  function saveTemplates(list) {
    try {
      localStorage.setItem(TPL_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      toast("Could not save the template in this browser: " + e.message, true);
    }
  }
  function RackView() {
    const Q = useQuery();
    const f = useFile();
    const id = Q.get("r");
    const rack = id ? f.racks[id] : null;
    const [tab, setTab] = useState(Q.get("tab") || "overview");
    const [sel, setSel] = useState(Q.get("d") || null);
    const qTab = Q.get("tab"), qD = Q.get("d");
    useEffect(() => {
      if (qTab) setTab(qTab);
    }, [qTab, id]);
    useEffect(() => {
      if (qD) setSel(qD);
    }, [qD, id]);
    if (!rack) return h(RackIndex);
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h(Link, { to: prodHref("rack"), className: "glp-link glp-cap" }, "\u2039 All racks"), h("h2", null, rack.name)),
        h("span", { className: "glp-dim" }, `${rack.ru} RU \xB7 ${rack.zone || "no location"}${rack.caseProfile ? " \xB7 " + rack.caseProfile : ""}`),
        h("span", { className: "glp-sp" }),
        h(RackActions, { rack })
      ),
      h("div", { className: "glp-tabs", role: "tablist" }, TABS.map(([k, n]) => h("button", { key: k, role: "tab", className: "glp-tab", "aria-selected": tab === k, onClick: () => setTab(k) }, n))),
      h(
        "div",
        { className: "gle-tab" },
        tab === "overview" && h(Overview, { rack }),
        (tab === "front" || tab === "rear") && h(FaceTab, { key: tab, rack, side: tab, sel, setSel, focusPort: Q.get("p"), focusCable: Q.get("c") }),
        tab === "wiring" && h(Wiring, { rack, sel, setSel, focus: Q.get("c") }),
        tab === "panels" && h(Panels, { rack }),
        tab === "external" && h(External, { rack }),
        tab === "power" && h(PowerTab, { rack }),
        tab === "network" && h(NetworkTab, { rack }),
        tab === "inventory" && h(Inventory, { rack }),
        tab === "docs" && h(Docs, { rack }),
        tab === "verify" && h(Verify, { rack }),
        tab === "history" && h(History, { rack })
      ),
      h(TraceModal)
    );
  }
  function RackActions({ rack }) {
    const [naming, setNaming2] = useState(null);
    const save4 = () => {
      const name = (naming ?? "").trim();
      if (!name) return toast("Give the template a name.", true);
      const t = eng_exports.racks.rackToTemplate(getFile(), rack.id, name);
      if (!saveTemplates([...loadTemplates(), t])) return toast("Could not save in this browser (storage full?).", true);
      setNaming2(null);
      toast(`Saved "${name}" to your rack templates (devices, panels and internal wiring). The show is unchanged.`);
    };
    const dup = () => {
      const t = eng_exports.racks.rackToTemplate(getFile(), rack.id, rack.name);
      const r = commit(`Duplicate ${rack.name}`, (x2) => eng_exports.racks.applyRackTemplate(x2, t), ["racks", "signal", "binder"]);
      if (r.ok && !r.result?.error) location.hash = q("rack", { r: r.result.id });
    };
    if (naming != null) return h(
      "form",
      { className: "glp-row", onSubmit: (e) => {
        e.preventDefault();
        save4();
      } },
      h("input", { autoFocus: true, value: naming, onChange: (e) => setNaming2(e.target.value), "aria-label": "Template name", placeholder: "Template name" }),
      h(Btn, { small: true, primary: true, type: "submit" }, "Save template"),
      h(Btn, { small: true, type: "button", onClick: () => setNaming2(null) }, "Cancel")
    );
    return F2(h("a", { className: "glp-btn", "data-primary": "1", href: q("add", { m: "library", rack: rack.id }) }, "+ Add equipment"), h(Btn, { small: true, onClick: dup }, "Duplicate rack"), h(Btn, { small: true, onClick: () => setNaming2(rack.name.replace(/^R\d+\s*·\s*/, "")) }, "Save as template"));
  }
  function Overview({ rack }) {
    const f = useFile();
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id);
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const wt = eng_exports.racks.rackWeight(f, rack.id);
    const pw = eng_exports.racks.rackPower(f, rack.id);
    const occ = eng_exports.racks.occupancy(f, rack.id).filter((o) => !o.depth);
    const used = new Set(occ.map((o) => `${o.side}${o.u}`)).size;
    const F0 = eng_exports.validate.validate(f).filter((x2) => x2.links.rack === rack.id || devs.some((d) => d.id === x2.links.device) || [...cab.internal, ...cab.external].some((c) => c.id === x2.links.cable));
    const set2 = (k, v) => commit(`Rack ${k}`, (x2) => {
      x2.racks[rack.id][k] = v;
    }, ["racks", "binder"]);
    return h(
      "div",
      { className: "gle-cols" },
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Rack"),
        h(
          "div",
          { className: "gle-kv" },
          h("span", null, "ID"),
          h("b", null, eng_exports.model.rackCode(rack)),
          h("span", null, "Name"),
          h("input", { defaultValue: rack.name, onBlur: (e) => e.target.value.trim() && e.target.value !== rack.name && set2("name", e.target.value.trim()) }),
          h("span", null, "Height"),
          h(Select, { value: String(rack.ru), onChange: (v) => {
            const over = devs.find((d) => d.rack.ru + eng_exports.racks.span(f, d) - 1 > +v);
            over ? toast(`${over.label} sits above U${v}. Move it first.`, true) : set2("ru", +v);
          }, options: eng_exports.racks.RACK_SIZES.map((n) => [String(n), `${n} RU`]) }),
          h("span", null, "Location"),
          h("input", { defaultValue: rack.zone ?? "", onBlur: (e) => e.target.value !== (rack.zone ?? "") && set2("zone", e.target.value) }),
          h("span", null, "Case"),
          h("input", { defaultValue: rack.caseProfile ?? "", onBlur: (e) => e.target.value !== (rack.caseProfile ?? "") && set2("caseProfile", e.target.value) }),
          h("span", null, "Depth (in)"),
          h("input", { type: "number", defaultValue: rack.depthIn ?? "", onBlur: (e) => set2("depthIn", e.target.value ? +e.target.value : null) })
        )
      ),
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Totals"),
        h(
          "div",
          { className: "gle-kv" },
          h("span", null, "Units used"),
          h("b", null, `${used} of ${rack.ru * 2} (front + rear)`),
          h("span", null, "Devices"),
          h("b", null, devs.length),
          h("span", null, "Internal cables"),
          h("b", null, cab.internal.length),
          h("span", null, "External connections"),
          h("b", null, cab.external.length),
          h("span", null, "Equipment weight"),
          h("b", null, `${wt.lb} lb${wt.unknown ? ` (+${wt.unknown} without a weight)` : ""}`),
          h("span", null, "Power (definition max)"),
          h("b", null, `${pw.w} W${pw.unknown ? ` (+${pw.unknown} without a figure)` : ""}`)
        )
      ),
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Findings (${F0.length})`),
        F0.length ? h("ul", { className: "gle-list" }, F0.slice(0, 15).map((x2) => h("li", { key: x2.id }, h(Pill, { tone: x2.severity === "critical" || x2.severity === "blocking" ? "bad" : "warn" }, x2.severity), " ", hrefFor(f, x2.links) ? h(Link, { to: hrefFor(f, x2.links), className: "glp-link" }, x2.title) : x2.title))) : h("p", { className: "glp-dim" }, "No findings for this rack.")
      )
    );
  }
  var FACE_MODES = [["real", "Real"], ["tidy", "Tidy"], ["simple", "Simple"]];
  function FaceTab({ rack, side, sel, setSel, focusPort, focusCable }) {
    const [mode, setMode0] = useState(() => {
      try {
        return localStorage.getItem("genlock.rackface.mode") || "real";
      } catch {
        return "real";
      }
    });
    const setMode = (m) => {
      setMode0(m);
      try {
        localStorage.setItem("genlock.rackface.mode", m);
      } catch {
      }
    };
    const bar = h(
      "div",
      { className: "glp-row grf-modes", role: "radiogroup", "aria-label": "Cable drawing" },
      h("span", { className: "glp-cap" }, "Cables"),
      FACE_MODES.map(([k, n]) => h("button", { key: k, type: "button", role: "radio", "aria-checked": mode === k, className: "glp-btn", "data-small": true, "data-primary": mode === k || void 0, onClick: () => setMode(k) }, n)),
      h("span", { className: "glp-faint" }, mode === "real" ? "Cables hang by their real length." : mode === "tidy" ? "Cables dressed along the side lacing channels." : "Units only.")
    );
    if (mode === "simple") return F2(bar, h(Elevation, { rack, side, sel, setSel }));
    return F2(bar, h(RackFace, { rack, side, sel, setSel, mode, focusPort, focusCable, Aside: h(DeviceSide, { rack, side, sel, setSel }) }));
  }
  function Elevation({ rack, side, sel, setSel }) {
    const f = useFile();
    const [detail, setDetail] = useState(false);
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id);
    const H = rack.ru * U;
    const W = 420;
    const yOf = (u, n) => H - (u + n - 1) * U;
    const [drag, setDrag] = useState(null);
    const drop = (u) => {
      if (!drag) return;
      const r = commit(`Move ${f.devices[drag].label} to U${u}`, (x2) => eng_exports.racks.moveInRack(x2, drag, { ru: u, side }), ["racks", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
      setDrag(null);
    };
    const occ = eng_exports.racks.occupancy(f, rack.id);
    return h(
      "div",
      { className: "gle-elev-wrap" },
      h(
        "div",
        null,
        h("div", { className: "glp-row" }, h("b", null, side === "front" ? "Front elevation" : "Rear elevation"), h("span", { className: "glp-sp" }), h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: detail, onChange: (e) => setDetail(e.target.checked) }), " Detailed (ports)")),
        h(
          "svg",
          { className: "gle-elev", viewBox: `0 0 ${W + 60} ${H + 20}`, width: W + 60, role: "img", "aria-label": `${rack.name} ${side} elevation` },
          h("rect", { x: 30, y: 0, width: W, height: H, className: "gle-rail" }),
          Array.from({ length: rack.ru }, (_, i) => {
            const u = i + 1;
            const y = H - u * U;
            const blocked = occ.find((o) => o.u === u && o.side === side);
            return h(
              "g",
              { key: u, onDragOver: (e) => e.preventDefault(), onDrop: () => drop(u) },
              h("rect", { x: 30, y, width: W, height: U, className: "gle-u", "data-busy": blocked ? blocked.depth ? "depth" : "1" : void 0 }),
              h("text", { x: 24, y: y + U * 0.68, className: "gle-un", textAnchor: "end" }, u),
              blocked?.depth && h("text", { x: 36, y: y + U * 0.68, className: "gle-faint" }, `behind ${f.devices[blocked.deviceId].label} (full depth)`)
            );
          }),
          devs.filter((d) => (d.rack.side ?? "front") === side).map((d) => {
            const n = eng_exports.racks.span(f, d);
            const p = eng_exports.model.profileOf(f, d);
            const y = yOf(d.rack.ru, n);
            const ports = eng_exports.model.portsOf(f, d.id);
            const isPanel2 = !!d.eng?.panelId;
            return h(
              "g",
              { key: d.id, className: "gle-dev", "data-sel": sel === d.id || void 0, draggable: true, onDragStart: () => setDrag(d.id), onClick: () => setSel(d.id), tabIndex: 0, role: "button", "aria-label": `${d.label} at U${d.rack.ru}`, onKeyDown: (e) => e.key === "Enter" && setSel(d.id) },
              h("rect", { x: 32, y: y + 1, width: W - 4, height: n * U - 2, rx: 3, className: isPanel2 ? "gle-devbox gle-panelbox" : "gle-devbox" }),
              h("text", { x: 40, y: y + 15, className: "gle-devname" }, d.label),
              h("text", { x: W + 22, y: y + 15, className: "gle-faint", textAnchor: "end" }, `${p?.name ?? "no definition"}${n > 1 ? ` \xB7 ${n}U` : ""}`),
              detail && n * U >= 22 && ports.slice(0, 40).map((pt, i) => h("g", { key: pt.id }, h("rect", { x: 40 + i * 9.6, y: y + n * U - 10, width: 8, height: 6, rx: 1, className: "gle-chip", style: { fill: eng_exports.ports.SIGNAL_BY_ID[eng_exports.ports.portSignal(pt)]?.color } }, h("title", null, `${pt.label} \xB7 ${pt.connector}`))))
            );
          })
        ),
        h("p", { className: "glp-faint" }, "Drag a device onto a unit to move it. Click a device to inspect it.")
      ),
      h(DeviceSide, { rack, side, sel, setSel })
    );
  }
  function DeviceSide({ rack, side, sel, setSel }) {
    const f = useFile();
    const d = sel ? f.devices[sel] : null;
    const profiles = useMemo(() => Object.values(f.gearProfiles).filter((p) => (p.ru ?? 0) > 0 && !["LED tiles", "LED frames", "Cable types", "Connectors"].includes(p.cat)).sort((a, b) => `${a.cat}${a.name}`.localeCompare(`${b.cat}${b.name}`)), [f.gearProfiles]);
    const [pid, setPid] = useState(profiles[0]?.id ?? "");
    const [at, setAt] = useState("");
    const add = () => {
      const r = commit("Add to rack", (x2) => eng_exports.racks.addDevice(x2, { profileId: pid, rackId: rack.id, ru: at ? +at : null, side }), ["racks", "signal", "binder"]);
      if (r.ok && r.result.error) toast(r.result.error, true);
      else if (r.ok) setSel(r.result.id);
    };
    return h(
      "aside",
      { className: "glp-panel gle-insp" },
      h("div", { className: "glp-cap" }, "Add equipment"),
      profiles.length ? F2(
        h(Select, { value: pid, onChange: setPid, options: profiles.map((p) => [p.id, `${p.cat} \xB7 ${p.name} (${p.ru}U)`]), "aria-label": "Definition" }),
        h("div", { className: "glp-row" }, h("input", { type: "number", min: 1, max: rack.ru, placeholder: "U (auto)", value: at, onChange: (e) => setAt(e.target.value), style: { width: 90 } }), h(Btn, { primary: true, small: true, onClick: add }, `Add to ${side}`)),
        h("p", { className: "glp-faint" }, "Lists rack-mount definitions in this show\u2019s library. Use + Add to show for the full catalog.")
      ) : h("p", { className: "glp-dim" }, "No rack-mount definitions in this show yet. Use + Add to show."),
      d && d.rack?.rackId === rack.id && h(DeviceInspector, { d, rack, setSel })
    );
  }
  function DeviceInspector({ d, rack, setSel }) {
    const f = useFile();
    const p = eng_exports.model.profileOf(f, d);
    const ports = eng_exports.model.portsOf(f, d.id);
    const idx = eng_exports.model.cableIndex(f);
    const others = Object.values(f.gearProfiles).filter((x2) => x2.id !== d.profileId && (x2.ru ?? 0) > 0 && x2.cat === p?.cat);
    const [rep, setRep] = useState(others[0]?.id ?? "");
    const act2 = (label2, fn) => {
      const r = commit(label2, fn, ["racks", "signal", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
      return r;
    };
    return h(
      "div",
      { className: "gle-insp-dev" },
      h("div", { className: "glp-cap" }, "Selected"),
      h("input", { defaultValue: d.label, key: d.id + d.label, onBlur: (e) => e.target.value.trim() && e.target.value !== d.label && act2("Rename device", (x2) => {
        x2.devices[d.id].label = e.target.value.trim();
      }), "aria-label": "Device name" }),
      h("div", { className: "glp-faint" }, `${p?.name ?? "No definition"} \xB7 U${d.rack.ru} ${d.rack.side ?? "front"} \xB7 ${eng_exports.racks.span(f, d)} RU${p?.lb ? ` \xB7 ${p.lb} lb` : ""}${p?.w ? ` \xB7 ${p.w} W` : ""}${p?.est ? " \xB7 spec estimated" : ""}`),
      h(
        "div",
        { className: "glp-row" },
        h(Btn, { small: true, onClick: () => act2("Flip side", (x2) => eng_exports.racks.moveInRack(x2, d.id, { ru: d.rack.ru, side: (d.rack.side ?? "front") === "front" ? "rear" : "front" })) }, "Flip front/rear"),
        h(Btn, { small: true, onClick: () => {
          const r = act2(`Duplicate ${d.label}`, (x2) => eng_exports.racks.duplicateDevice(x2, d.id));
          r.ok && r.result?.id && setSel(r.result.id);
        } }, "Duplicate"),
        h(Btn, { small: true, onClick: () => act2(`Take ${d.label} out of the rack`, (x2) => eng_exports.racks.unrack(x2, d.id)) }, "Unrack"),
        h(Btn, { small: true, onClick: () => openTrace({ deviceId: d.id }) }, "Trace signal")
      ),
      others.length > 0 && h("div", { className: "glp-row" }, h(Select, { value: rep, onChange: setRep, options: others.map((x2) => [x2.id, x2.name]), "aria-label": "Replace with" }), h(Btn, { small: true, onClick: () => act2(`Replace ${d.label}`, (x2) => eng_exports.racks.replaceDevice(x2, d.id, rep)) }, "Replace")),
      !ports.length && p?.ports && h(Btn, { small: true, primary: true, onClick: () => act2(`Create ports for ${d.label}`, (x2) => {
        eng_exports.ports.ensureDevicePorts(x2, d.id);
      }) }, "Create ports from definition"),
      h("div", { className: "glp-cap" }, `Ports (${ports.length})`),
      h("ul", { className: "gle-ports" }, ports.map((pt) => h("li", { key: pt.id }, h(SignalTag, { id: eng_exports.ports.portSignal(pt) }), ` ${pt.label}`, h("span", { className: "glp-faint" }, ` ${pt.dir} \xB7 ${pt.connector}`), (idx.get(pt.id) ?? []).map((c) => h("span", { key: c.id, className: "glp-pill", "data-tone": "info" }, c.cable_tag)))))
    );
  }
  function Wiring({ rack, sel, setSel, focus }) {
    const f = useFile();
    const [pick2, setPick] = useState(null);
    const [pair, setPair] = useState(null);
    const [show, setShow] = useState({ all: true, ids: true, len: true, conn: false, signal: "", onlySel: false, unresolved: false, unverified: false });
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const clickPort = (pid) => {
      if (!pick2) return setPick(pid);
      if (pick2 === pid) return setPick(null);
      setPair({ from: pick2, to: pid });
      setPick(null);
    };
    const visible = cab.internal.filter((c) => {
      if (!show.all) return false;
      const d = eng_exports.wiring.describe(f, c);
      if (show.signal && d.signal !== show.signal) return false;
      if (show.onlySel && sel && d.fromDevice?.id !== sel && d.toDevice?.id !== sel) return false;
      if (show.unverified && d.verify === "verified") return false;
      if (show.unresolved && d.spec && d.ft != null) return false;
      return true;
    });
    const T2 = (k) => h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: !!show[k], onChange: (e) => setShow({ ...show, [k]: e.target.checked }) }), " ", { all: "Show connections", ids: "Cable IDs", len: "Lengths", conn: "Connectors", onlySel: "Selected device only", unresolved: "Unresolved only", unverified: "Unverified only" }[k]);
    return F2(
      h(
        "div",
        { className: "glp-row gle-tools" },
        T2("all"),
        T2("ids"),
        T2("len"),
        T2("conn"),
        T2("onlySel"),
        T2("unresolved"),
        T2("unverified"),
        h(Select, { value: show.signal, onChange: (v) => setShow({ ...show, signal: v }), options: [["", "All signals"], ...eng_exports.ports.SIGNALS.map((s) => [s.id, s.name])], "aria-label": "Signal type" })
      ),
      h("p", { className: "glp-faint" }, pick2 ? `Source: ${eng_exports.model.portName(f, pick2)}. Now click the destination port (Esc to cancel).` : "Click a port, then a second port, to create a connection. You can also drag from one port to another."),
      h(WiringCanvas, { rack, devs, cables: visible, show, pick: pick2, clickPort, sel, setSel, onPair: setPair, focus }),
      pair && h(Modal, { title: "New internal connection", onClose: () => setPair(null) }, h(ConnectForm2, { from: pair.from, to: pair.to, onDone: () => setPair(null) })),
      h("h3", { className: "gle-h" }, `Internal wiring schedule (${cab.internal.length})`),
      h(CableTable, { cables: cab.internal, focus, cols: "internal" })
    );
  }
  function WiringCanvas({ rack, devs, cables, show, pick: pick2, clickPort, sel, setSel, onPair, focus }) {
    const f = useFile();
    const [drag, setDrag] = useState(null);
    const ROWH = 54;
    const CHIP = 56;
    const W = Math.max(900, 180 + Math.max(0, ...devs.map((d) => eng_exports.model.portsOf(f, d.id).length)) * CHIP);
    const pos = /* @__PURE__ */ new Map();
    devs.forEach((d, i) => {
      eng_exports.model.portsOf(f, d.id).forEach((p, j) => pos.set(p.id, { x: 180 + j * CHIP + CHIP / 2, y: i * ROWH + 38 }));
    });
    const H = devs.length * ROWH + 20;
    const placed = [...pos.values()].map((P2) => ({ x: P2.x, cy: P2.y - 2, w: CHIP - 6, h: 20 }));
    const spot = (x2, y, w) => {
      const hit = (yy2) => placed.some((b) => Math.abs(b.x - x2) < (b.w + w) / 2 && Math.abs(b.cy - (yy2 - 3)) < (b.h + 10) / 2);
      let yy = y;
      for (let k = 1; k <= 16 && hit(yy); k++) yy = y + (k % 2 ? 1 : -1) * 6 * Math.ceil(k / 2);
      placed.push({ x: x2, cy: yy - 3, w, h: 10 });
      return yy;
    };
    const paths = cables.map((c, i) => {
      const a = pos.get(c.source_port_id);
      const b = pos.get(c.destination_port_id);
      if (!a || !b) return null;
      const d = eng_exports.wiring.describe(f, c);
      const s = eng_exports.ports.SIGNAL_BY_ID[d.signal] ?? eng_exports.ports.SIGNAL_BY_ID.UNASSIGNED;
      const bow = 18 + i % 5 * 7;
      const midY = Math.max(a.y, b.y) + bow;
      const path2 = a.y === b.y ? `M${a.x},${a.y + 8} C${a.x},${midY} ${b.x},${midY} ${b.x},${b.y + 8}` : `M${a.x},${a.y + 8} C${a.x + 40},${(a.y + b.y) / 2} ${b.x - 40},${(a.y + b.y) / 2} ${b.x},${b.y + 8}`;
      const lbl = [show.ids && c.cable_tag, show.len && d.ft != null && `${d.m} m`, show.conn && `${d.connA}\u2192${d.connB}`].filter(Boolean).join(" \xB7 ");
      return h(
        "g",
        { key: c.id, className: "gle-cable", "data-focus": focus === c.id || void 0, onClick: () => openTrace({ cableId: c.id }), tabIndex: 0, role: "button", "aria-label": `${c.cable_tag} ${d.from} to ${d.to}` },
        h("path", { d: path2, stroke: s.color, strokeDasharray: s.dash || void 0, fill: "none", strokeWidth: 2 }),
        lbl && h("text", { x: (a.x + b.x) / 2, y: spot((a.x + b.x) / 2, (a.y === b.y ? midY : (a.y + b.y) / 2) - 3, lbl.length * 6.2), className: "gle-clbl", textAnchor: "middle" }, lbl),
        h("title", null, `${c.cable_tag} \xB7 ${d.from} \u2192 ${d.to} \xB7 ${d.spec || "no type"} \xB7 ${d.ft != null ? d.m + " m" : "no length"}`)
      );
    });
    return h(
      "div",
      { className: "gle-canvas", onKeyDown: (e) => e.key === "Escape" && clickPort(pick2) },
      h(
        "svg",
        { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Internal wiring" },
        devs.map((d, i) => h(
          "g",
          { key: d.id },
          h("rect", { x: 4, y: i * ROWH + 6, width: W - 8, height: ROWH - 10, rx: 4, className: "gle-wrow", "data-sel": sel === d.id || void 0, onClick: () => setSel(d.id) }),
          h("text", { x: 12, y: i * ROWH + 24, className: "gle-devname" }, d.label),
          h("text", { x: 12, y: i * ROWH + 40, className: "gle-faint" }, `U${d.rack.ru} ${d.rack.side ?? "front"}`),
          eng_exports.model.portsOf(f, d.id).map((p) => {
            const P2 = pos.get(p.id);
            const s = eng_exports.ports.SIGNAL_BY_ID[eng_exports.ports.portSignal(p)];
            return h(
              "g",
              {
                key: p.id,
                className: "gle-port",
                "data-pick": pick2 === p.id || void 0,
                tabIndex: 0,
                role: "button",
                "aria-label": `${d.label} ${p.label}`,
                onClick: () => clickPort(p.id),
                onKeyDown: (e) => e.key === "Enter" && clickPort(p.id),
                onPointerDown: () => setDrag(p.id),
                onPointerUp: () => {
                  if (drag && drag !== p.id) {
                    onPair({ from: drag, to: p.id });
                  }
                  setDrag(null);
                }
              },
              h("rect", { x: P2.x - CHIP / 2 + 3, y: P2.y - 12, width: CHIP - 6, height: 20, rx: 3, style: { stroke: s?.color } }),
              h("text", { x: P2.x, y: P2.y + 2, textAnchor: "middle" }, p.label.length > 9 ? p.label.slice(0, 8) + "\u2026" : p.label),
              h("title", null, `${p.label} \xB7 ${p.dir} \xB7 ${p.connector} \xB7 ${s?.name}`)
            );
          })
        )),
        paths
      )
    );
  }
  function Panels({ rack }) {
    const f = useFile();
    const panels = Object.values(f.patchPanels).filter((p) => p.rackId === rack.id);
    const [open, setOpen] = useState(panels.find((p) => p.deviceId)?.id ?? null);
    return F2(
      h(PanelDesigner, { rack, panelId: open, setPanel: setOpen }),
      panels.some((p) => !p.deviceId) && h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Panels from the Racks tool (label-only)"),
        h("p", { className: "glp-faint" }, "These panels were drawn in GENLOCK\u2019s Racks \u203A Patch panels tool and have labels but no port-level mapping. They stay as they are; open them there."),
        h("ul", { className: "gle-list" }, panels.filter((p) => !p.deviceId).map((p) => h("li", { key: p.id }, `${p.code ?? ""} ${p.name ?? ""}`, " ", h("a", { className: "glp-link", href: "#/racks/patch-panels" }, "Open in Racks \u2192"))))
      )
    );
  }
  function External({ rack }) {
    const f = useFile();
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const devs = new Set(Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).map((d) => d.id));
    const idx = eng_exports.model.cableIndex(f);
    const avail = Object.values(f.ports).filter((p) => devs.has(p.deviceId) && !idx.has(p.id) && (f.devices[p.deviceId]?.eng?.panelId ? p.side === "front" : true));
    return F2(
      h("p", { className: "glp-faint" }, `${cab.external.length} external connections. ${avail.length} free connectors on this rack (patch-panel fronts and device ports). Connect them in `, h(Link, { to: prodHref("cabling"), className: "glp-link" }, "Show cabling"), "."),
      h(CableTable, { cables: cab.external, cols: "external" })
    );
  }
  function PowerTab({ rack }) {
    const f = useFile();
    const P2 = eng_exports.rackpower;
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
    const dist2 = P2.distros(f);
    const mine = devs.filter((d) => P2.isDistro(f, d));
    const loads2 = P2.loads(f);
    const total = eng_exports.racks.rackPower(f, rack.id);
    const act2 = (label2, fn) => {
      const r = commit(label2, fn, ["racks", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
    };
    const feedCell = (d, idx) => {
      const fd = d.power?.feeds?.[idx] ?? {};
      const val = fd.from ?? (fd.circuit ? "__c" : "");
      return h(
        "div",
        { className: "gle-feed" },
        h(Select, {
          value: val,
          "aria-label": `${d.label} feed ${"AB"[idx]}`,
          onChange: (v) => act2(`Feed ${d.label}`, (x2) => P2.setFeed(x2, d.id, idx, v === "__c" ? { circuit: fd.circuit || "Circuit" } : { from: v || null })),
          options: [["", "\u2014"], ...dist2.filter((x2) => x2.id !== d.id).map((x2) => [x2.id, `${x2.label}${x2.rack?.rackId && x2.rack.rackId !== rack.id ? ` (${eng_exports.model.rackCode(f.racks[x2.rack.rackId])})` : ""}`]), ["__c", "Venue circuit\u2026"]]
        }),
        fd.from ? h("input", { key: `o${fd.outlet}`, defaultValue: fd.outlet ?? "", placeholder: "outlet", "aria-label": `${d.label} feed ${"AB"[idx]} outlet`, style: { width: 56 }, onBlur: (e) => e.target.value !== String(fd.outlet ?? "") && act2(`Outlet for ${d.label}`, (x2) => P2.setFeed(x2, d.id, idx, { from: fd.from, outlet: e.target.value })) }) : null,
        !fd.from && val === "__c" ? h("input", { key: `c${fd.circuit}`, defaultValue: fd.circuit, placeholder: "circuit", "aria-label": `${d.label} feed ${"AB"[idx]} circuit`, style: { width: 110 }, onBlur: (e) => e.target.value !== fd.circuit && act2(`Circuit for ${d.label}`, (x2) => P2.setFeed(x2, d.id, idx, { circuit: e.target.value })) }) : null
      );
    };
    const num = (d, k, label2, w = 56) => h("input", { key: `${k}${d.power?.[k]}`, defaultValue: d.power?.[k] ?? "", placeholder: label2, "aria-label": `${d.label} ${label2}`, style: { width: w }, onBlur: (e) => e.target.value !== String(d.power?.[k] ?? "") && act2(`${d.label} ${label2}`, (x2) => P2.setDistro(x2, d.id, { [k]: e.target.value })) });
    return F2(
      h("p", null, h("b", null, `${total.w} W`), " known draw in this rack", total.unknown ? h("span", { className: "glp-warn" }, ` \xB7 ${total.unknown} device(s) have no wattage in their definition (shown as unknown, not guessed)`) : null),
      h("h3", { className: "gle-h" }, "Feeds"),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["U", "Device", "Draw", "Supplies", "Feed A", "Feed B", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, devs.map((d) => {
          const w = P2.wattsOf(f, d);
          const n = P2.psuCount(f, d);
          const isD = P2.isDistro(f, d);
          return h(
            "tr",
            { key: d.id },
            h("td", null, d.rack.ru),
            h("td", null, d.label, isD ? h(Pill, { tone: "info" }, "distribution") : null),
            h("td", null, w == null ? h("span", { className: "glp-warn" }, "unknown") : `${w} W`),
            h("td", null, h(Select, {
              value: String(d.power?.psu ?? ""),
              "aria-label": `${d.label} power supplies`,
              onChange: (v) => act2(`Supplies for ${d.label}`, (x2) => {
                x2.devices[d.id].power = { ...x2.devices[d.id].power ?? {}, psu: v ? +v : void 0 };
              }),
              options: [["", n ? `${n} (definition)` : "unknown"], ["1", "1"], ["2", "2"]]
            })),
            h("td", null, P2.isPassive(f, d) && !d.power?.feeds?.length ? h("span", { className: "glp-faint" }, "passive") : feedCell(d, 0)),
            h("td", null, !P2.isPassive(f, d) && (n === 2 || d.power?.feeds?.[1]) ? feedCell(d, 1) : h("span", { className: "glp-faint" }, "\u2014")),
            h("td", null, h("label", { className: "glp-faint", title: "Treat this device as power distribution (PDU/UPS) so other gear can be fed from it" }, h("input", { type: "checkbox", checked: isD, onChange: (e) => act2(`${d.label} distribution`, (x2) => {
              x2.devices[d.id].power = { ...x2.devices[d.id].power ?? {}, distro: e.target.checked };
            }) }), " PDU"))
          );
        }))
      ),
      h("h3", { className: "gle-h" }, "Distribution in this rack"),
      mine.length ? h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["PDU / UPS", "Rating A", "Volts", "Outlets", "Load", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, mine.map((d) => {
          const L = loads2.find((x2) => x2.from === d.id);
          return h(
            "tr",
            { key: d.id },
            h("td", null, d.label),
            h("td", null, num(d, "ratingA", "A")),
            h("td", null, num(d, "volts", "V")),
            h("td", null, num(d, "outlets", "n")),
            h("td", null, L ? `${L.watts} W${L.unknown ? ` + ${L.unknown} unknown` : ""}${L.amps != null ? ` \xB7 ${L.amps} A` : ""}` : "nothing assigned"),
            h("td", null, L?.pct != null ? h(Pill, { tone: L.pct > 100 ? "bad" : L.pct > 80 || L.atLeast ? "warn" : "ok", title: L.atLeast ? `At least ${L.pct}%: ${L.unknown} device(s) have no wattage in their definition` : void 0 }, `${L.atLeast ? "\u2265 " : ""}${L.pct}%`) : h("span", { className: "glp-faint" }, L ? "enter A and V" : ""))
          );
        }))
      ) : h("p", { className: "glp-dim" }, 'No PDU or UPS in this rack. Add one from the library, or tick "PDU" on a device that distributes power.'),
      loads2.some((L) => !L.from && L.devices.some((x2) => f.devices[x2.id]?.rack?.rackId === rack.id)) && h("p", { className: "glp-faint" }, "Venue circuits: ", loads2.filter((L) => !L.from).map((L) => `${L.circuit} (${L.watts} W${L.unknown ? ` + ${L.unknown} unknown` : ""})`).join(", ")),
      h("p", { className: "glp-faint" }, P2.LOAD_ASSUMPTION, " Show power, distro and LED circuits stay in the Distro and LED power tools.")
    );
  }
  function NetworkTab({ rack }) {
    const f = useFile();
    const P2 = eng_exports.rackpower;
    const rows = P2.networkPlan(f, rack.id);
    const setNet = (pid, k, v) => commit("Network assignment", (x2) => {
      x2.ports[pid].net = { ...x2.ports[pid].net ?? {}, [k]: v };
    }, ["signal", "binder"]);
    const ips = /* @__PURE__ */ new Map();
    for (const p of Object.values(f.ports)) if (p.net?.ip) ips.set(p.net.ip, (ips.get(p.net.ip) ?? 0) + 1);
    const cell = (r, k, w, bad) => h("td", null, h("input", { key: `${k}${r[k]}`, defaultValue: r[k], "aria-label": `${r.device} ${r.port} ${k}`, "aria-invalid": bad || void 0, style: { width: w }, onBlur: (e) => e.target.value.trim() !== r[k] && setNet(r.portId, k, e.target.value.trim()) }));
    const csvRows = [["Rack", "Device", "Port", "IP", "VLAN", "Hostname", "Cable", "Far end"], ...P2.networkPlan(f).map((r) => [r.rack, r.device, r.port, r.ip, r.vlan, r.host, r.cable, r.far])];
    if (!rows.length) return h("p", { className: "glp-dim" }, "No network ports on the gear in this rack.");
    return F2(
      h(
        "div",
        { className: "glp-row" },
        h("span", { className: "glp-faint" }, `${rows.length} network ports \xB7 ${rows.filter((r) => r.ip).length} addressed`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, onClick: () => download(`${f.show.name} IP plan.csv`, eng_exports.files.csv(csvRows)) }, "IP plan (CSV, whole show)")
      ),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Device", "Port", "IP", "VLAN", "Hostname", "Cable", "Lands on"].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, rows.map((r) => {
          const badIp = r.ip && (!P2.ipValid(r.ip) || ips.get(r.ip) > 1);
          return h(
            "tr",
            { key: r.portId },
            h("td", null, r.device),
            h("td", null, r.port),
            cell(r, "ip", 120, badIp),
            cell(r, "vlan", 60, !P2.vlanValid(r.vlan)),
            cell(r, "host", 140),
            h("td", null, r.cable || "\u2014"),
            h("td", null, r.far || h("span", { className: "glp-faint" }, "not patched")),
            badIp ? h("td", { className: "glp-bad" }, ips.get(r.ip) > 1 ? "duplicate" : "not IPv4") : null
          );
        }))
      )
    );
  }
  function Inventory({ rack }) {
    const f = useFile();
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const bySpec = /* @__PURE__ */ new Map();
    for (const c of cab.internal) {
      const k = `${c.cable_type_model || "no type"} \xB7 ${c.length_feet != null ? eng_exports.model.ftToM(c.length_feet) + " m" : "no length"}`;
      bySpec.set(k, (bySpec.get(k) ?? 0) + 1);
    }
    return h(
      "div",
      { className: "gle-cols" },
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["U", "Side", "Device", "Definition", "Weight lb"].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, devs.map((d) => {
          const p = eng_exports.model.profileOf(f, d);
          return h("tr", { key: d.id }, h("td", null, d.rack.ru), h("td", null, d.rack.side ?? "front"), h("td", null, d.label), h("td", null, p?.name ?? "\u2014"), h("td", null, p?.lb ?? "\u2014"));
        }))
      ),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Internal cable", "Qty"].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, [...bySpec].map(([k, n]) => h("tr", { key: k }, h("td", null, k), h("td", null, n))))
      )
    );
  }
  function Docs({ rack }) {
    const f = useFile();
    return F2(
      h("p", { className: "glp-faint" }, "Generated from this rack\u2019s records each time. Show name, revision, issue date and page numbers are on every page."),
      h("div", { className: "glp-row" }, rackDocs(f, rack).map((d) => h(Btn, { key: d.id, onClick: d.run }, d.name)))
    );
  }
  function Verify({ rack }) {
    const f = useFile();
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const me = whoAmI();
    const [failing, setFailing] = useState(null);
    const [note, setNote] = useState("");
    const rec = (c, res, n = "") => {
      commit(`${res === "pass" ? "Verify" : "Fail"} ${c.cable_tag}`, (x2) => eng_exports.wiring.verify(x2, { kind: "cable", id: c.id }, res, { by: me, note: n }), ["signal", "binder"]);
      setFailing(null);
      setNote("");
    };
    const all = [...cab.internal, ...cab.external];
    return F2(
      !me && h("p", { className: "glp-warn" }, "Set your name in the PM workspace so verification records who tested."),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Cable", "From", "To", "Status", "Verification", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, all.map((c) => {
          const d = eng_exports.wiring.describe(f, c);
          return h(
            "tr",
            { key: c.id },
            h("td", null, c.cable_tag),
            h("td", null, d.from),
            h("td", null, d.to),
            h("td", null, d.state),
            h("td", null, d.verify, c.verification?.by ? ` \xB7 ${c.verification.by}` : "", c.verification?.note ? h("div", { className: "glp-faint" }, c.verification.note) : null),
            h("td", null, failing === c.id ? h(
              "form",
              { className: "glp-row", onSubmit: (e) => {
                e.preventDefault();
                rec(c, "fail", note.trim());
              } },
              h("input", { autoFocus: true, value: note, onChange: (e) => setNote(e.target.value), placeholder: "What failed?", "aria-label": `What failed on ${c.cable_tag}` }),
              h(Btn, { small: true, danger: true, type: "submit" }, "Record fail"),
              h(Btn, { small: true, type: "button", onClick: () => setFailing(null) }, "Cancel")
            ) : F2(h(Btn, { small: true, onClick: () => rec(c, "pass") }, "Pass"), " ", h(Btn, { small: true, onClick: () => {
              setFailing(c.id);
              setNote("");
            } }, "Fail")))
          );
        }))
      )
    );
  }
  function History({ rack }) {
    const f = useFile();
    const revs = f.engineering?.revisions ?? [];
    const devIds = new Set(Object.values(f.devices).filter((d2) => d2.rack?.rackId === rack.id).map((d2) => d2.id));
    const cab = eng_exports.wiring.cablesForRack(f, rack.id);
    const cabIds = new Set([...cab.internal, ...cab.external].map((c) => c.id));
    if (!revs.length) return h(Empty, { title: "No revision issued yet." }, h(Link, { to: prodHref("revisions"), className: "glp-link" }, "Issue one in Revisions \u2192"));
    const last = revs.at(-1);
    const d = eng_exports.revisions.compare(f, last.no);
    const mine = (k, set2) => [...d[k].added, ...d[k].removed, ...d[k].changed].filter((x2) => set2.has(x2.id));
    const ch = [...mine("cables", cabIds), ...mine("devices", devIds)];
    return F2(
      h("p", null, `Revision ${last.no} (${last.label}) issued ${new Date(last.issuedAt).toLocaleString()}. Changes to this rack since: `, h("b", null, ch.length)),
      h("ul", { className: "gle-list" }, ch.map((x2) => h("li", { key: x2.id }, (x2.now ?? x2.was)?.tag ?? (x2.now ?? x2.was)?.label, " ", x2.fields ? `changed (${x2.fields.join(", ")})` : x2.now ? "added" : "removed"))),
      h(Link, { to: prodHref("revisions"), className: "glp-link" }, "All revisions \u2192")
    );
  }

  // src/production/ui/eng/addto.js
  var A2 = () => eng_exports.addto;
  var MODES2 = [
    ["library", "Equipment library"],
    ["venue", "Place in venue"],
    ["packages", "Saved packages"],
    ["copy", "Copy from another show"],
    ["import", "Import"]
  ];
  var PKG_KEY = "genlock.eng.packages";
  var loadPackages = () => loadJson(PKG_KEY, []);
  var savePackages = (list) => saveJson(PKG_KEY, list);
  var appLibrary = () => {
    try {
      return A().gearLibrary?.() ?? [];
    } catch {
      return [];
    }
  };
  var zoneOptions = (f) => [["", "No zone"], ...Object.keys(f.venue?.zones ?? {}).map((z) => [z, z])];
  var rackOptions = (f, none = "No rack") => [["", none], ...Object.values(f.racks).map((r) => [r.id, `${eng_exports.model.rackCode(r)} \xB7 ${r.name.replace(/^R\d+\s*·\s*/, "")} (${r.ru} RU)`])];
  function Result({ res, onClose }) {
    if (!res) return null;
    const f = getFile();
    const rackIds = [...new Set((res.devices ?? res.added ?? []).map((id) => f.devices[id]?.rack?.rackId).filter(Boolean))];
    return h(
      "div",
      { className: "gle-result", role: "status" },
      h("b", null, res.summary),
      res.notes?.length ? h("ul", { className: "gle-list" }, res.notes.map((n, i) => h("li", { key: i, className: "glp-warn" }, n))) : null,
      res.keptProfiles?.length ? h("p", { className: "glp-faint" }, `Kept this show's own definition for: ${res.keptProfiles.join(", ")}.`) : null,
      h(
        "div",
        { className: "glp-row" },
        rackIds.map((id) => h("a", { key: id, className: "glp-btn", href: q("rack", { r: id }) }, `Open ${eng_exports.model.rackCode(f.racks[id])}`)),
        h("a", { className: "glp-btn", href: q("add", { m: "venue" }) }, "Place in venue"),
        h("a", { className: "glp-btn", href: prodHref("validation") }, "Check validation"),
        onClose && h(Btn, { onClick: onClose }, "Done")
      )
    );
  }
  function AddView() {
    const Q = new URLSearchParams(location.hash.split("?")[1] ?? "");
    const [mode, setMode] = useState(Q.get("m") || "library");
    const qm = Q.get("m");
    useEffect(() => {
      if (qm) setMode(qm);
    }, [qm]);
    const Tab = { library: LibraryTab, venue: VenueTab, packages: PackagesTab, copy: CopyTab, import: ImportTab }[mode] ?? LibraryTab;
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Engineering"), h("h2", null, "+ Add to show")),
        h("span", { className: "glp-dim" }, "Everything added gets new IDs. Nothing already in the show is overwritten.")
      ),
      h("div", { className: "glp-tabs", role: "tablist" }, MODES2.map(([k, n]) => h("button", { key: k, role: "tab", type: "button", "aria-selected": mode === k, className: "glp-tab", onClick: () => {
        setMode(k);
        history.replaceState(null, "", q("add", { m: k, ...Q.get("rack") ? { rack: Q.get("rack") } : {} }));
      } }, n))),
      h(Tab, { rackId: Q.get("rack") || "" })
    );
  }
  function LibraryTab({ rackId: rack0 }) {
    const f = useFile();
    const lib = useMemo(() => A2().libraryEntries(f, appLibrary()), [f.gearProfiles]);
    const cats = useMemo(() => [...new Set(lib.map((p2) => p2.cat).filter(Boolean))].sort(), [lib]);
    const [qs, setQ] = useState("");
    const [cat2, setCat] = useState("");
    const [rackOnly, setRackOnly] = useState(!!rack0);
    const [sel, setSel] = useState(null);
    const [qty, setQty] = useState("1");
    const [rackId, setRack] = useState(rack0);
    const [ru, setRu] = useState("");
    const [side, setSide] = useState("front");
    const [zone, setZone] = useState("");
    const [label2, setLabel] = useState("");
    const [place, setPlace] = useState(false);
    const [res, setRes] = useState(null);
    const hits = A2().searchLibrary(lib, { q: qs, cat: cat2, rackOnly });
    const p = sel ? lib.find((x2) => x2.id === sel) : null;
    const s = p ? A2().specSummary(p) : null;
    const add = () => {
      const r = commit(`Add ${qty} \xD7 ${p.name}`, (x2) => A2().addFromLibrary(x2, { profile: p, qty: +qty, rackId: s.ru !== 0 && rackId || null, ru: ru ? +ru : null, side, zone, label: label2 }), ["racks", "signal", "venue", "binder"]);
      if (!r.ok) return;
      if (r.result.error) return toast(r.result.error, true);
      let placed = 0;
      if (place) {
        const keys = new Set(r.result.added.map((id) => A2().venueKeyFor(getFile(), { deviceId: id })));
        const todo = (A().venueTodo?.() ?? []).filter((t) => keys.has(t.key)).map((t) => ({ ...t, ...zone && A2().zonePoint(getFile(), zone) ? { at: A2().zonePoint(getFile(), zone) } : {} }));
        if (todo.length) placed = A().venuePlace(todo).length;
      }
      setRes({ ...r.result, summary: `Added ${r.result.added.length} \xD7 ${p.name}.${place ? ` ${placed} placed in the venue.` : ""}` });
    };
    return h(
      "div",
      { className: "gle-split" },
      h(
        "section",
        { className: "glp-panel" },
        h(
          "div",
          { className: "glp-row" },
          h("input", { type: "search", placeholder: `Search ${lib.length} definitions`, value: qs, onChange: (e) => setQ(e.target.value), "aria-label": "Search the equipment library", style: { flex: 1 } }),
          h(Select, { value: cat2, onChange: setCat, options: [["", "All categories"], ...cats.map((c) => [c, c])], "aria-label": "Category" }),
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: rackOnly, onChange: (e) => setRackOnly(e.target.checked) }), " Rack-mount only")
        ),
        h(
          "div",
          { className: "gle-libwrap" },
          h(
            "table",
            { className: "glp-table gle-lib" },
            h("thead", null, h("tr", null, ["Equipment", "Category", "RU", "Power", "Weight", "Ports", ""].map((x2) => h("th", { key: x2 }, x2)))),
            h("tbody", null, hits.slice(0, 80).map((x2) => {
              const ss = A2().specSummary(x2);
              return h(
                "tr",
                { key: x2.id, "data-sel": sel === x2.id || void 0, onClick: () => {
                  setSel(x2.id);
                  setRes(null);
                }, tabIndex: 0, onKeyDown: (e) => e.key === "Enter" && setSel(x2.id), "aria-label": `Select ${x2.name}` },
                h("td", null, h("b", null, x2.name), x2.model ? h("div", { className: "glp-faint" }, x2.model) : null),
                h("td", null, x2.cat ?? "\u2014"),
                h("td", null, ss.ru == null ? h("span", { className: "glp-warn" }, "?") : ss.ru === 0 ? "not racked" : ss.ru),
                h("td", null, ss.w == null ? h("span", { className: "glp-warn" }, "unknown") : `${ss.w} W`),
                h("td", null, ss.lb == null ? h("span", { className: "glp-warn" }, "unknown") : `${ss.lb} lb`),
                h("td", null, ss.ports || h("span", { className: "glp-warn" }, "none")),
                h("td", null, x2.est ? h(Pill, { tone: "warn", title: "The library marks these figures as estimated" }, "estimated") : x2.source === "show" ? h(Pill, { tone: "info" }, "this show") : null)
              );
            }))
          ),
          hits.length > 80 && h("p", { className: "glp-faint" }, `${hits.length - 80} more; narrow the search.`),
          !hits.length && h("p", { className: "glp-dim" }, "Nothing matches. If the equipment is not in the library, use Import: it is added as an unverified placeholder you can fill in.")
        )
      ),
      h(
        "section",
        { className: "glp-panel gle-addform" },
        !p ? h("p", { className: "glp-dim" }, "Pick equipment on the left.") : F2(
          h("div", { className: "glp-cap" }, "Add"),
          h("h3", null, p.name),
          h("p", { className: "glp-faint" }, [p.model, p.cat, s.ru ? `${s.ru} RU` : s.ru === 0 ? "not rack-mounted" : null, `${s.ports} ports`].filter(Boolean).join(" \xB7 ")),
          s.unknown.length ? h("p", { className: "glp-warn" }, `Not in the definition: ${s.unknown.join(", ")}. Shown as unknown, never guessed.`) : null,
          p.est ? h("p", { className: "glp-warn" }, "Estimated figures: verify against the manufacturer before use.") : null,
          h("label", { className: "glp-f" }, "Quantity", h("input", { type: "number", min: 1, max: 200, value: qty, onChange: (e) => setQty(e.target.value) })),
          h("label", { className: "glp-f" }, "Rack", h(Select, { value: s.ru === 0 ? "" : rackId, onChange: setRack, options: rackOptions(f, s.ru === 0 ? "Not rack-mounted" : "No rack"), disabled: s.ru === 0 })),
          rackId && s.ru !== 0 && h(
            "div",
            { className: "glp-row" },
            h("label", { className: "glp-f" }, "At U (first one)", h("input", { type: "number", min: 1, value: ru, placeholder: "first free", onChange: (e) => setRu(e.target.value), style: { width: 90 } })),
            h("label", { className: "glp-f" }, "Side", h(Select, { value: side, onChange: setSide, options: [["front", "Front"], ["rear", "Rear"]] }))
          ),
          h("label", { className: "glp-f" }, "Zone", h(Select, { value: zone, onChange: setZone, options: zoneOptions(f) })),
          h("label", { className: "glp-f" }, "Name", h("input", { value: label2, placeholder: p.name, onChange: (e) => setLabel(e.target.value) })),
          h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: place, onChange: (e) => setPlace(e.target.checked) }), " Also place in the venue (cameras and racks)"),
          h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: add }, `Add ${Math.max(1, +qty || 1)} to show`)),
          h(Result, { res, onClose: () => setRes(null) })
        )
      )
    );
  }
  function VenueTab() {
    const f = useFile();
    const todo = useMemo(() => A().venueTodo?.() ?? [], [f]);
    const [zones, setZones] = useState({});
    const at = (t) => zones[t.key] && A2().zonePoint(f, zones[t.key]) ? { at: A2().zonePoint(f, zones[t.key]) } : {};
    const place = (items) => {
      const ids = A().venuePlace(items.map((t) => ({ ...t, ...at(t) })));
      toast(`Placed ${ids.length} item(s). Drag them into position in the Venue tool.`);
    };
    const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId && !todo.some((t) => t.deviceId === d.id) && !f.venue.pieces.some((p) => p.deviceId === d.id));
    return F2(
      h("p", { className: "glp-dim" }, "Racks, cameras and screens that are in the show but not yet in the room. Placing one puts it at a starting spot (or the zone you pick); fine-tune it in the ", h("a", { className: "glp-link", href: "#/venue/" }, "Venue tool"), ". Gear inside a rack moves with its rack."),
      todo.length ? F2(
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Item", "From", "Zone", ""].map((x2) => h("th", { key: x2 }, x2)))),
          h("tbody", null, todo.map((t) => h(
            "tr",
            { key: t.key },
            h("td", null, h("b", null, t.name), h("div", { className: "glp-faint" }, t.sub)),
            h("td", null, t.from),
            h("td", null, h(Select, { value: zones[t.key] ?? "", onChange: (v) => setZones({ ...zones, [t.key]: v }), options: [["", "Starting spot"], ...zoneOptions(f).slice(1)], "aria-label": `Zone for ${t.name}` })),
            h("td", null, h(Btn, { small: true, onClick: () => place([t]) }, "Place"))
          )))
        ),
        h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: () => place(todo) }, `Place all ${todo.length}`))
      ) : h(Empty, { title: "Everything is in the room." }, h("p", { className: "glp-dim" }, "New racks, cameras and screens appear here as they are added.")),
      loose.length ? h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Not in a rack and not placed (${loose.length})`),
        h("p", { className: "glp-faint" }, "The venue places racks, cameras and screens. Put other gear in a rack, or set its zone so cable lengths can be estimated."),
        h("ul", { className: "gle-list" }, loose.slice(0, 40).map((d) => h(
          "li",
          { key: d.id },
          d.label,
          h("span", { className: "glp-faint" }, ` \xB7 ${d.zone || "no zone"}`),
          " ",
          h(Select, { value: d.zone || "", onChange: (v) => commit(`Set zone for ${d.label}`, (x2) => {
            x2.devices[d.id].zone = v;
          }, ["venue", "signal"]), options: zoneOptions(f), "aria-label": `Zone for ${d.label}` })
        )))
      ) : null
    );
  }
  function PackagesTab() {
    const f = useFile();
    const [list, setList] = useState(loadPackages());
    const tpls = loadTemplates().map((t) => A2().asPackage(t));
    const [zone, setZone] = useState("");
    const [res, setRes] = useState(null);
    const [name, setName] = useState("");
    const [selR, setSelR] = useState({});
    const [selD, setSelD] = useState({});
    const apply = (pkg) => {
      const r = commit(`Add package ${pkg.name}`, (x2) => A2().applyPackage(x2, pkg, { zone }), ["racks", "signal", "venue", "binder"]);
      if (r.ok && r.result.error) return toast(r.result.error, true);
      if (r.ok) setRes({ ...r.result, summary: `Added ${pkg.name}: ${r.result.racks.length} rack(s) ${r.result.racks.join(", ")}, ${r.result.devices.length} device(s), ${r.result.cables.length} connection(s).` });
    };
    const save4 = () => {
      const rackIds = Object.keys(selR).filter((k) => selR[k]);
      const deviceIds = Object.keys(selD).filter((k) => selD[k]);
      if (!rackIds.length && !deviceIds.length) return toast("Tick at least one rack or device.", true);
      const pkg = A2().capturePackage(getFile(), { name: name.trim() || "Package", rackIds, deviceIds });
      const next = [...loadPackages(), pkg];
      if (!savePackages(next)) return toast("Could not save in this browser (storage full?). Download it instead.", true);
      setList(next);
      setSelR({});
      setSelD({});
      setName("");
      toast(`Saved "${pkg.name}" to your package library.`);
    };
    const remove = (id) => {
      const next = loadPackages().filter((p) => p.id !== id);
      savePackages(next);
      setList(next);
    };
    const all = [...list, ...tpls.map((t) => ({ ...t, fromTemplate: true }))];
    const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId);
    return F2(
      h("div", { className: "glp-row" }, h("span", { className: "glp-faint" }, "Add into zone"), h(Select, { value: zone, onChange: setZone, options: [["", "Keep saved zones"], ...zoneOptions(f).slice(1)], "aria-label": "Zone for added package" })),
      h(Result, { res, onClose: () => setRes(null) }),
      all.length ? h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Package", "Contents", "From", "Saved", ""].map((x2) => h("th", { key: x2 }, x2)))),
        h("tbody", null, all.map((p) => h(
          "tr",
          { key: p.id },
          h("td", null, h("b", null, p.name), p.fromTemplate ? h(Pill, { tone: "info" }, "rack template") : null),
          h("td", null, `${p.counts?.racks ?? p.racks.length} rack(s) \xB7 ${p.counts?.devices ?? 0} device(s) \xB7 ${p.counts?.cables ?? 0} connection(s)`),
          h("td", null, p.source?.show || "\u2014"),
          h("td", null, p.savedAt ? new Date(p.savedAt).toLocaleDateString() : "\u2014"),
          h(
            "td",
            null,
            h(Btn, { small: true, primary: true, onClick: () => apply(p) }, "Add to show"),
            " ",
            h(Btn, { small: true, onClick: () => download(`${p.name.replace(/[^\w-]+/g, "_")}.genlock-package.json`, JSON.stringify(p, null, 1), "application/json") }, "Download"),
            " ",
            !p.fromTemplate && h(Btn, { small: true, onClick: () => remove(p.id) }, "Delete")
          )
        )))
      ) : h(Empty, { title: "No saved packages yet." }, h("p", { className: "glp-dim" }, "Save racks and gear from this show below; they can then be added to any show.")),
      h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Save a package from this show"),
        h("p", { className: "glp-faint" }, "Racks come with everything in them, their patch panels and internal wiring. Connections between items in the package are kept. Verification and packing state are not carried over."),
        h(
          "div",
          { className: "gle-checks" },
          Object.values(f.racks).map((r) => h("label", { key: r.id }, h("input", { type: "checkbox", checked: !!selR[r.id], onChange: (e) => setSelR({ ...selR, [r.id]: e.target.checked }) }), ` ${eng_exports.model.rackCode(r)} \xB7 ${r.name.replace(/^R\d+\s*·\s*/, "")}`)),
          loose.map((d) => h("label", { key: d.id }, h("input", { type: "checkbox", checked: !!selD[d.id], onChange: (e) => setSelD({ ...selD, [d.id]: e.target.checked }) }), ` ${d.label}`))
        ),
        h("div", { className: "glp-row" }, h("input", { placeholder: "Package name", value: name, onChange: (e) => setName(e.target.value), "aria-label": "Package name" }), h(Btn, { primary: true, onClick: save4 }, "Save package"))
      )
    );
  }
  function CopyTab() {
    const f = useFile();
    const [shows, setShows] = useState(null);
    const [sid, setSid] = useState("");
    const [selR, setSelR] = useState({});
    const [selD, setSelD] = useState({});
    const [zone, setZone] = useState("");
    const [res, setRes] = useState(null);
    useEffect(() => {
      let live = true;
      (A().listShows?.() ?? Promise.resolve([])).then((s) => live && setShows(s.filter((x2) => x2.id !== f.show.id && x2.file))).catch(() => live && setShows([]));
      return () => {
        live = false;
      };
    }, [f.show.id]);
    if (!shows) return h("p", { className: "glp-dim" }, "Reading your shows\u2026");
    if (!shows.length) return h(Empty, { title: "No other shows on this device." }, h("p", { className: "glp-dim" }, "Shows saved in this browser appear here."));
    const src = shows.find((s) => s.id === sid)?.file ?? null;
    const cand = src ? A2().copyCandidates(src) : null;
    const go2 = () => {
      const rackIds = Object.keys(selR).filter((k) => selR[k]);
      const deviceIds = Object.keys(selD).filter((k) => selD[k]);
      if (!rackIds.length && !deviceIds.length) return toast("Tick at least one rack or device.", true);
      const r = commit(`Copy from ${src.show.name}`, (x2) => A2().copyFromShow(x2, src, { rackIds, deviceIds, zone }), ["racks", "signal", "venue", "binder"]);
      if (r.ok && r.result.error) return toast(r.result.error, true);
      if (r.ok) {
        setRes({ ...r.result, summary: `Copied from ${src.show.name}: ${r.result.racks.length} rack(s), ${r.result.devices.length} device(s), ${r.result.cables.length} connection(s).` });
        setSelR({});
        setSelD({});
      }
    };
    return F2(
      h("p", { className: "glp-dim" }, "Copies get new IDs in this show. The other show is not changed and nothing stays linked to it."),
      h(
        "div",
        { className: "glp-row" },
        h(Select, { value: sid, onChange: (v) => {
          setSid(v);
          setSelR({});
          setSelD({});
          setRes(null);
        }, options: [["", "Pick a show"], ...shows.map((s) => [s.id, `${s.name}${s.updatedAt ? ` \xB7 saved ${new Date(s.updatedAt).toLocaleDateString()}` : ""}`])], "aria-label": "Show to copy from" }),
        h(Select, { value: zone, onChange: setZone, options: [["", "Keep zones"], ...zoneOptions(f).slice(1)], "aria-label": "Zone for copies" })
      ),
      h(Result, { res, onClose: () => setRes(null) }),
      cand && h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Racks (${cand.racks.length})`),
        cand.racks.length ? h("div", { className: "gle-checks" }, cand.racks.map((r) => h("label", { key: r.id }, h("input", { type: "checkbox", checked: !!selR[r.id], onChange: (e) => setSelR({ ...selR, [r.id]: e.target.checked }) }), ` ${r.code} \xB7 ${String(r.name).replace(/^R\d+\s*·\s*/, "")} \xB7 ${r.ru} RU \xB7 ${r.devices} devices`))) : h("p", { className: "glp-faint" }, "None."),
        h("div", { className: "glp-cap" }, `Equipment not in a rack (${cand.loose.length})`),
        cand.loose.length ? h("div", { className: "gle-checks" }, cand.loose.map((d) => h("label", { key: d.id }, h("input", { type: "checkbox", checked: !!selD[d.id], onChange: (e) => setSelD({ ...selD, [d.id]: e.target.checked }) }), ` ${d.label}`, d.profile ? h("span", { className: "glp-faint" }, ` \xB7 ${d.profile}`) : null))) : h("p", { className: "glp-faint" }, "None."),
        h("p", { className: "glp-faint" }, "LED walls, venue pieces and binder pages are not copied here; use the Screens and Venue tools for those."),
        h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: go2 }, "Copy into this show"))
      )
    );
  }
  var SAMPLE = "name,model,qty,rack,ru,side,zone,label\r\nSony HXCU-FB80 CCU,HXCU-FB80,2,R02,,front,videoWorld,\r\nMystery converter,,1,,,,,\r\n";
  function ImportTab() {
    const f = useFile();
    const [text, setText] = useState("");
    const [pv, setPv] = useState(null);
    const [skip, setSkip] = useState({});
    const [choices, setChoices] = useState({});
    const [res, setRes] = useState(null);
    const lib = useMemo(() => A2().libraryEntries(f, appLibrary()), [f.gearProfiles]);
    const preview2 = (t = text) => {
      setPv(A2().previewImport(getFile(), t, appLibrary()));
      setSkip({});
      setChoices({});
      setRes(null);
    };
    const onFile = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 2e7) return toast("That file is over 20 MB.", true);
      file.text().then((t) => {
        setText(t);
        preview2(t);
      });
    };
    const apply = () => {
      const r = commit("Import equipment", (x2) => A2().applyImport(x2, pv, appLibrary(), { choices, skip: Object.keys(skip).filter((k) => skip[k]).map(Number) }), ["racks", "signal", "venue", "binder"]);
      if (r.ok && r.result.error) return toast(r.result.error, true);
      if (r.ok) {
        const n = r.result.devices?.length ?? 0;
        setRes({ ...r.result, summary: pv.format === "package" ? `Imported: ${r.result.racks.length} rack(s), ${n} device(s), ${r.result.cables.length} connection(s).` : `Imported ${n} device(s)${r.result.placeholders ? `, ${r.result.placeholders} as unverified placeholder definitions` : ""}.` });
        setPv(null);
      }
    };
    const near = (row) => {
      const w = String(row.model || row.name).toLowerCase().split(/\s+/).filter((x2) => x2.length > 2)[0];
      return w ? lib.filter((p) => `${p.name} ${p.model ?? ""}`.toLowerCase().includes(w)).slice(0, 25) : [];
    };
    return F2(
      h("p", { className: "glp-dim" }, "CSV (columns: name, model, qty, rack, ru, side, zone, label) or JSON (a GENLOCK package, rack template or show file). You see exactly what will happen before anything changes."),
      h(
        "div",
        { className: "glp-row" },
        h("input", { type: "file", accept: ".csv,.tsv,.txt,.json", onChange: onFile, "aria-label": "Import file" }),
        h(Btn, { small: true, onClick: () => download("genlock-import-template.csv", SAMPLE) }, "Download CSV template")
      ),
      h("textarea", { className: "gle-paste", rows: 5, value: text, onChange: (e) => setText(e.target.value), placeholder: "\u2026or paste CSV / JSON here", "aria-label": "Paste import data" }),
      h("div", { className: "glp-row" }, h(Btn, { onClick: () => preview2() }, "Preview")),
      h(Result, { res, onClose: () => setRes(null) }),
      pv?.error && h("p", { className: "glp-warn", role: "alert" }, pv.error),
      pv && !pv.error && h(
        "section",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Preview"),
        h("p", null, pv.summary),
        pv.format === "rows" && h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Row", "Item", "Qty", "Definition", "Rack", "Notes", "Skip"].map((x2) => h("th", { key: x2 }, x2)))),
          h("tbody", null, pv.rows.map((r) => h(
            "tr",
            { key: r.i, "data-skip": r.skip || skip[r.i] || void 0 },
            h("td", null, r.i + 2),
            h("td", null, h("b", null, r.name || "\u2014"), r.label ? h("div", { className: "glp-faint" }, r.label) : null),
            h("td", null, r.qty),
            h("td", null, r.skip ? "\u2014" : h(Select, {
              value: choices[r.i] ?? r.matchId ?? "",
              onChange: (v) => setChoices({ ...choices, [r.i]: v }),
              "aria-label": `Definition for row ${r.i + 2}`,
              options: [["", "Placeholder (unverified)"], ...[...new Map([...r.matchId ? [lib.find((p) => p.id === r.matchId)] : [], ...near(r)].filter(Boolean).map((p) => [p.id, p])).values()].map((p) => [p.id, `${p.name}${p.id === r.matchId ? ` (matched by ${r.by})` : ""}`])]
            })),
            h("td", null, r.rackId ? eng_exports.model.rackCode(f.racks[r.rackId]) : r.rackTxt ? h("span", { className: "glp-warn" }, `${r.rackTxt}?`) : "\u2014", r.ru ? ` U${r.ru}` : ""),
            h("td", null, r.issues.map((x2, k) => h("div", { key: k, className: x2.sev === "info" ? "glp-faint" : "glp-warn" }, x2.text))),
            h("td", null, r.skip ? "skipped" : h("input", { type: "checkbox", checked: !!skip[r.i], onChange: (e) => setSkip({ ...skip, [r.i]: e.target.checked }), "aria-label": `Skip row ${r.i + 2}` }))
          )))
        ),
        h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: apply }, "Import into this show"), h(Btn, { onClick: () => setPv(null) }, "Cancel"))
      )
    );
  }

  // src/production/ui/eng/flow.js
  var NW = 170;
  var NH = 46;
  function FlowView() {
    const f = useFile();
    const [collapse, setCollapse] = useState(true);
    const [signal, setSignal] = useState("");
    const [rackId, setRack] = useState("");
    const [labels, setLabels] = useState(true);
    const [power, setPower] = useState(false);
    const [sel, setSel] = useState(null);
    const [drag, setDrag] = useState(null);
    const flow = useMemo(() => eng_exports.flow.buildFlow(f, { collapsePanels: collapse, signal, rackId, excludePower: !power && signal !== "POWER" }), [f, collapse, signal, rackId, power]);
    const pos = new Map(flow.nodes.map((n) => [n.id, drag?.id === n.id ? { ...n, x: drag.x, y: drag.y } : n]));
    const W = Math.max(900, ...flow.nodes.map((n) => pos.get(n.id).x + NW + 60));
    const H = Math.max(360, ...flow.nodes.map((n) => pos.get(n.id).y + NH + 40));
    const bundles = useMemo(() => {
      const m = /* @__PURE__ */ new Map();
      for (const e of flow.edges) {
        const k = `${e.from}|${e.to}|${e.signal}|${e.open ? "o" : ""}`;
        if (!m.has(k)) m.set(k, { key: k, from: e.from, to: e.to, edges: [] });
        m.get(k).edges.push(e);
      }
      return [...m.values()].flatMap((B) => B.edges.length > 2 ? [B] : B.edges.map((e) => ({ key: e.id, from: e.from, to: e.to, edges: [e] })));
    }, [flow]);
    const hot = sel ? new Set(flow.edges.filter((e) => e.from === sel || e.to === sel).map((e) => e.id)) : null;
    const svgPoint = (ev) => {
      const svg = ev.currentTarget.ownerSVGElement ?? ev.currentTarget;
      const r = svg.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    };
    const down = (ev, n) => {
      ev.stopPropagation();
      const p = svgPoint(ev);
      const at = pos.get(n.id);
      ev.currentTarget.setPointerCapture?.(ev.pointerId);
      setDrag({ id: n.id, dx: p.x - at.x, dy: p.y - at.y, x: at.x, y: at.y, moved: false });
    };
    const move = (ev) => {
      if (!drag) return;
      const p = svgPoint(ev);
      const x2 = Math.max(0, p.x - drag.dx), y = Math.max(0, p.y - drag.dy);
      if (Math.abs(x2 - drag.x) + Math.abs(y - drag.y) > 0.5) setDrag({ ...drag, x: x2, y, moved: true });
    };
    const up = (n) => {
      if (!drag) return;
      if (drag.moved) commit(`Move ${f.devices[n.id]?.label} in signal flow`, (x2) => eng_exports.flow.setNodePos(x2, n.id, drag.x, drag.y), ["signal"]);
      else setSel(sel === n.id ? null : n.id);
      setDrag(null);
    };
    const exportSvg = () => {
      const el = document.querySelector(".gle-flow svg");
      if (!el) return;
      const clone3 = el.cloneNode(true);
      clone3.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
      style.textContent = "text{font:11px system-ui,sans-serif;fill:#e8ecef}.gle-fn rect{fill:#1b2026;stroke:#3a434c}.gle-fn[data-panel] rect{stroke-dasharray:4 3}.gle-fsub{fill:#9aa3ad;font-size:9.5px}.gle-flbl{font:9px monospace;fill:#cfd6dc;paint-order:stroke;stroke:#0b0e13;stroke-width:3px}";
      clone3.prepend(style);
      const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      bg.setAttribute("width", "100%");
      bg.setAttribute("height", "100%");
      bg.setAttribute("fill", "#0f1215");
      clone3.prepend(bg);
      const title = `${f.show.name} \xB7 Signal flow${signal ? ` \xB7 ${eng_exports.ports.SIGNAL_BY_ID[signal]?.name}` : ""}${rackId ? ` \xB7 ${eng_exports.model.rackCode(f.racks[rackId])}` : ""}`;
      download(`${f.show.name} signal flow.svg`, `<?xml version="1.0" encoding="UTF-8"?>
<!-- ${title.replace(/--/g, "-")} -->
` + new XMLSerializer().serializeToString(clone3), "image/svg+xml");
    };
    const sigs = [...new Set(eng_exports.flow.flowEdges(f, { collapsePanels: false }).map((e) => e.signal))];
    const selNode = sel && f.devices[sel];
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Engineering"), h("h2", null, "Signal flow")),
        h("span", { className: "glp-dim" }, `${flow.nodes.length} devices \xB7 ${flow.edges.length} connections`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, onClick: exportSvg }, "Export SVG"),
        h(Btn, { small: true, onClick: () => commit("Reset signal flow layout", (x2) => eng_exports.flow.resetLayout(x2), ["signal"]) }, "Auto-arrange")
      ),
      h(
        "div",
        { className: "glp-row gle-tools" },
        h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: collapse, onChange: (e) => setCollapse(e.target.checked) }), " Pass through patch panels"),
        h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: power, onChange: (e) => setPower(e.target.checked) }), " Power cables"),
        h("label", { className: "glp-faint" }, h("input", { type: "checkbox", checked: labels, onChange: (e) => setLabels(e.target.checked) }), " Cable IDs"),
        h(Select, { value: signal, onChange: setSignal, options: [["", "All signals"], ...sigs.map((s) => [s, eng_exports.ports.SIGNAL_BY_ID[s]?.name ?? s])], "aria-label": "Signal type" }),
        h(Select, { value: rackId, onChange: setRack, options: [["", "All racks"], ...Object.values(f.racks).map((r) => [r.id, `${eng_exports.model.rackCode(r)} \xB7 ${r.name.replace(/^R\d+\s*·\s*/, "")}`])], "aria-label": "Rack" })
      ),
      h("p", { className: "glp-faint" }, "Sources on the left, destinations on the right. Drag a box to arrange (saved with the show). Click a line to trace it; click a box to highlight its connections."),
      !flow.nodes.length ? h(Empty, { title: "No connections to draw." }, h("p", { className: "glp-dim" }, "Connect equipment in a rack or in Show cabling and it appears here.")) : h(
        "div",
        { className: "gle-flow" },
        h(
          "svg",
          { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Signal flow: ${flow.edges.length} connections`, onPointerMove: move, onClick: () => setSel(null) },
          h("defs", null, h("marker", { id: "gle-arrow", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 8, markerHeight: 8, markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" }, h("path", { d: "M0,0 L8,4 L0,8 z", fill: "context-stroke" }))),
          bundles.map((B) => {
            const e = B.edges[0];
            const a = pos.get(e.from), b = pos.get(e.to);
            if (!a || !b) return null;
            const s = eng_exports.ports.SIGNAL_BY_ID[e.signal];
            const same = bundles.filter((x3) => x3.from === B.from && x3.to === B.to);
            const k = same.indexOf(B) - (same.length - 1) / 2;
            const x1 = a.x + NW, y1 = a.y + NH / 2 + k * 6, x2 = b.x, y2 = b.y + NH / 2 + k * 6;
            const c = x2 < x1 + 20 ? Math.max(60, Math.abs(y2 - y1) / 2) : Math.max(40, (x2 - x1) / 2);
            const d = `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
            const n = B.edges.length;
            const fault = B.edges.some((x3) => x3.status === "fault");
            const open = B.edges.every((x3) => x3.open);
            const dim = hot && !B.edges.some((x3) => hot.has(x3.id));
            const text = n > 1 ? `${n} connections ${eng_exports.ports.SIGNAL_BY_ID[e.signal]?.name ?? ""}: ${B.edges.map((x3) => eng_exports.flow.edgeText(f, x3)).join("; ")}` : eng_exports.flow.edgeText(f, e);
            const lbl = n > 1 ? `${n} \xD7 ${e.tags[0]}\u2026` : e.tags.length > 2 ? `${e.tags[0]} \u2026 ${e.tags.at(-1)}` : e.tags.join(" + ");
            return h(
              "g",
              {
                key: B.key,
                className: "gle-fe",
                "data-dim": dim || void 0,
                "data-n": n > 1 ? n : void 0,
                tabIndex: 0,
                role: "button",
                "aria-label": text,
                onClick: (ev) => {
                  ev.stopPropagation();
                  openTrace({ cableId: e.cableIds[0] });
                },
                onKeyDown: (ev) => ev.key === "Enter" && openTrace({ cableId: e.cableIds[0] })
              },
              h("path", { d, className: "gle-fhit" }),
              h("path", { d, stroke: fault ? "var(--status-fail,#e5484d)" : s?.color ?? "#888", strokeDasharray: open ? "2 4" : s?.dash || void 0, fill: "none", strokeWidth: (n > 1 ? Math.min(7, 1.6 + Math.log2(n) * 1.3) : 1.6) + (dim === false && hot ? 1 : 0), markerEnd: "url(#gle-arrow)" }),
              labels && h("text", { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 4, textAnchor: "middle", className: "gle-flbl" }, lbl),
              h("title", null, n > 1 ? `${n} connections, click to trace the first. ${B.edges.map((x3) => x3.tags.join("+")).join(", ")}` : text)
            );
          }),
          flow.nodes.map((n) => {
            const p = pos.get(n.id);
            return h(
              "g",
              {
                key: n.id,
                className: "gle-fn",
                transform: `translate(${p.x},${p.y})`,
                "data-sel": sel === n.id || void 0,
                "data-panel": n.panel || void 0,
                "data-moved": n.moved || void 0,
                tabIndex: 0,
                role: "button",
                "aria-label": `${n.label}${n.rack ? ` in ${n.rack}` : ""}`,
                onPointerDown: (ev) => down(ev, n),
                onPointerUp: () => up(n),
                onClick: (ev) => ev.stopPropagation(),
                onKeyDown: (ev) => ev.key === "Enter" && setSel(sel === n.id ? null : n.id)
              },
              h("rect", { width: NW, height: NH, rx: 6 }),
              h("text", { x: 10, y: 19 }, n.label.length > 24 ? n.label.slice(0, 23) + "\u2026" : n.label),
              h("text", { x: 10, y: 35, className: "gle-fsub" }, [n.rack || "no rack", `${n.ins} in \xB7 ${n.outs} out`].join(" \xB7 "))
            );
          })
        )
      ),
      selNode && h(
        "section",
        { className: "glp-panel gle-fsel" },
        h("b", null, selNode.label),
        selNode.rack?.rackId ? h(Pill, { tone: "info" }, eng_exports.model.rackCode(f.racks[selNode.rack.rackId])) : null,
        " ",
        h(Btn, { small: true, onClick: () => openTrace({ deviceId: sel }) }, "Trace from here"),
        " ",
        selNode.rack?.rackId && h("a", { className: "glp-btn", href: q("rack", { r: selNode.rack.rackId, d: sel }) }, "Open rack"),
        h("ul", { className: "gle-list" }, flow.edges.filter((e) => e.from === sel || e.to === sel).map((e) => h("li", { key: e.id }, eng_exports.flow.edgeText(f, e))))
      ),
      h(TraceModal)
    );
  }

  // src/production/ui/eng/looms.js
  var TABS2 = [["routing", "Venue routing"], ["looms", "Looms"], ["cases", "Cases & truck"]];
  var STATUS = { ok: ["ok", "Long enough"], short: ["bad", "Too short"], unset: ["warn", "No length"], unplaced: ["info", "End not in venue"], "led-plan": ["info", "LED cable plan"] };
  function tryCommit(label2, fn, tags) {
    let probe;
    try {
      probe = fn(structuredClone(getFile()));
    } catch (e) {
      probe = { error: e.message || String(e) };
    }
    if (probe?.error) {
      toast(probe.error, true);
      return probe;
    }
    return commit(label2, fn, tags).result;
  }
  var loomSheetHref = (id) => "#" + A().Ku("signal", "cables") + `?tab=looms${id ? `&loom=${encodeURIComponent(id)}` : ""}`;
  function LoomsView() {
    const Q = useQuery();
    const [tab, setTab] = useState(Q.get("tab") || "routing");
    const qTab = Q.get("tab");
    useEffect(() => {
      if (qTab) setTab(qTab);
    }, [qTab]);
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Engineering"), h("h2", null, "Routing, looms & cases")),
        h("span", { className: "glp-sp" }),
        h(Link, { to: href("venue", ""), className: "glp-btn", "data-small": true }, "Venue plan"),
        h(Link, { to: loomSheetHref(), className: "glp-btn", "data-small": true }, "Loom worksheets"),
        h(Link, { to: href("truck", "pack"), className: "glp-btn", "data-small": true }, "Truck pack")
      ),
      h("div", { className: "glp-tabs", role: "tablist" }, TABS2.map(([k, n]) => h("button", { key: k, role: "tab", className: "glp-tab", "aria-selected": tab === k, onClick: () => setTab(k) }, n))),
      h(
        "div",
        { className: "gle-tab" },
        tab === "routing" && h(Routing, { focus: Q.get("c") }),
        tab === "looms" && h(Looms, { focus: Q.get("loom") }),
        tab === "cases" && h(Cases)
      )
    );
  }
  function Routing({ focus }) {
    const f = useFile();
    const rows = useMemo(() => eng_exports.venueroute.lengthPlan(f), [f]);
    const [sel, setSel] = useState(focus || null);
    const [tick, setTick] = useState(() => /* @__PURE__ */ new Set());
    const [adding, setAdding] = useState(false);
    const [show, setShow] = useState("all");
    const row = rows.find((r) => r.id === sel) ?? null;
    const counts3 = rows.reduce((m, r) => (m[r.status] = (m[r.status] ?? 0) + 1, m), {});
    const changing = rows.filter((r) => r.changes);
    const shown = rows.filter((r) => show === "all" || (show === "changes" ? r.changes : r.status === show));
    const toggle = (id) => setTick((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
    const apply = () => {
      const ids = [...tick];
      const r = commit(`Set ${ids.length} cable length(s) from venue routes`, (x2) => eng_exports.venueroute.applyLengths(x2, ids), ["signal", "venue"]);
      const out = r.result;
      if (out) toast(`${out.changed.length} cable(s) updated${out.skipped.length ? `; ${out.skipped.length} skipped (${out.skipped.map((s) => `${s.tag}: ${s.why}`).join("; ")})` : ""}.`, !!out.skipped.length && !out.changed.length);
      setTick(/* @__PURE__ */ new Set());
    };
    const setRoute = (patch, label2) => row && tryCommit(label2 ?? `Route ${row.tag}`, (x2) => eng_exports.venueroute.setCableRoute(x2, row.id, patch), ["venue", "signal"]);
    const route = row ? eng_exports.venueroute.cableRoute(f, row.id) : null;
    return F2(
      h("p", { className: "glp-faint" }, "Lengths come from where each end sits in the venue plan and the route between them, plus a 5 ft service loop at each end and any slack, rounded up to a stock length. Nothing changes until you tick rows and press Apply; a cable is never shortened and locked lengths are left alone."),
      h(
        "div",
        { className: "glp-row gle-tools" },
        h(Stat, { n: rows.length, label: "external cables" }),
        h(Stat, { n: counts3.short ?? 0, label: "too short" }),
        h(Stat, { n: counts3.unset ?? 0, label: "no length" }),
        h(Stat, { n: counts3.unplaced ?? 0, label: "end not placed" }),
        h("span", { className: "glp-sp" }),
        h(Select, { value: show, onChange: setShow, "aria-label": "Show rows", options: [["all", "All rows"], ["changes", "Would change"], ["short", "Too short"], ["unset", "No length"], ["unplaced", "End not placed"], ["ok", "Long enough"]] }),
        h(Btn, { small: true, onClick: () => setTick(new Set(changing.map((r) => r.id))), disabled: !changing.length }, `Tick ${changing.length} that change`),
        h(Btn, { small: true, primary: true, disabled: !tick.size, onClick: apply }, `Apply ${tick.size || ""} ticked`.replace("  ", " ")),
        h(Btn, { small: true, onClick: () => download(`${f.show.name} cable lengths.csv`, eng_exports.venueroute.lengthCsv(f, rows)) }, "Export CSV")
      ),
      h(
        "div",
        { className: "gle-split" },
        h(
          "div",
          { className: "gle-scroll" },
          rows.length ? h(
            "table",
            { className: "glp-table gle-route-table" },
            h("thead", null, h("tr", null, h("th", null, ""), h("th", null, "Cable"), h("th", null, "From \u2192 To"), h("th", null, "Route"), h("th", null, "Need"), h("th", null, "Stock"), h("th", null, "Now"), h("th", null, "Status"))),
            h("tbody", null, shown.map((r) => h(
              "tr",
              { key: r.id, "data-sel": sel === r.id || void 0, onClick: () => setSel(r.id), style: { cursor: "pointer" } },
              h("td", { onClick: (e) => e.stopPropagation() }, r.changes ? h("input", { type: "checkbox", checked: tick.has(r.id), onChange: () => toggle(r.id), "aria-label": `Tick ${r.tag}` }) : r.locked ? h("span", { title: "Length locked" }, "\u{1F512}") : null),
              h("td", null, h("strong", null, r.tag)),
              h("td", { className: "glp-dim" }, `${r.from} \u2192 ${r.to}`),
              h("td", null, r.m.routeFt != null ? `${r.m.routeFt} ft` : "\u2014", " ", h("small", { className: "glp-faint" }, eng_exports.venueroute.SOURCE_NAME[r.m.source] ?? (r.m.missing.length ? `${r.m.missing.join(", ")} not placed` : "")), r.m.estimate && r.m.source !== "estimate" ? h(Pill, { tone: "warn", title: "An end is placed by zone only" }, "zone") : null),
              h("td", null, r.req ? `${r.req.need} ft` : "\u2014"),
              h("td", null, r.stock ? `${r.stock.ft} ft${r.stock.standard ? "" : " (custom)"}` : "\u2014"),
              h("td", null, r.current != null ? `${r.current} ft` : "\u2014"),
              h("td", null, h(Pill, { tone: STATUS[r.status][0] }, STATUS[r.status][1]))
            )))
          ) : h(Empty, { title: "No external cables yet" }, "Connect equipment in different racks or places (Show cabling) and its cables show here.")
        ),
        h(
          "div",
          { className: "gle-side" },
          row ? F2(
            h("h3", null, row.tag, " ", h("small", { className: "glp-dim" }, `${row.from} \u2192 ${row.to}`)),
            row.status === "led-plan" ? h("p", null, "This run is generated by the LED plan; its route and length are set in the venue cable plan.", " ", h(Link, { to: href("venue", ""), className: "glp-link" }, "Open the venue plan")) : F2(
              h(VenueMini, { f, row, adding, onAdd: (pt) => setRoute({ pts: [...route?.pts ?? [], pt] }, `Add a waypoint to ${row.tag}`) }),
              !row.m.a || !row.m.b ? h("p", { className: "gle-warn" }, `Place ${row.m.missing.join(" and ")} in the venue plan (or give it a zone) to measure this cable. `, h(Link, { to: prodHref2("add", { m: "venue" }), className: "glp-link" }, "Place in venue")) : null,
              h(
                "div",
                { className: "glp-row" },
                h(Btn, { small: true, primary: adding, onClick: () => setAdding(!adding), disabled: !row.m.a || !row.m.b }, adding ? "Done adding points" : "Add waypoints on the plan"),
                h(Btn, { small: true, onClick: () => setRoute({ pts: (route?.pts ?? []).slice(0, -1) }, `Remove a waypoint from ${row.tag}`), disabled: !route?.pts?.length }, "Undo last point"),
                h(Btn, { small: true, onClick: () => commit(`Clear the route of ${row.tag}`, (x2) => eng_exports.venueroute.clearCableRoute(x2, row.id), ["venue", "signal"]), disabled: !route }, "Clear route")
              ),
              h(
                "div",
                { className: "gle-form" },
                h("label", null, "Route", h(Select, { value: route?.mode ?? "floor", onChange: (v) => setRoute({ mode: v }), options: [["floor", "Along the floor"], ["overhead", "Overhead"]] })),
                route?.mode === "overhead" && h("label", null, "Trim height ft", h("input", { type: "number", min: 0, defaultValue: route?.h ?? eng_exports.venueroute.OVERHEAD_FT, key: `h${row.id}${route?.h}`, onBlur: (e) => setRoute({ h: +e.target.value || eng_exports.venueroute.OVERHEAD_FT }) })),
                h("label", null, "Slack %", h("input", { type: "number", min: 0, max: 50, defaultValue: route?.slackPct ?? 0, key: `s${row.id}${route?.slackPct}`, onBlur: (e) => setRoute({ slackPct: +e.target.value || 0 }) })),
                h("label", null, "Measured on site ft", h("input", { type: "number", min: 0, step: 0.1, placeholder: "tape length", defaultValue: route?.measured ?? "", key: `m${row.id}${route?.measured}`, onBlur: (e) => setRoute({ measured: e.target.value }) }))
              ),
              row.m.loom && h("p", { className: "glp-faint" }, `In loom ${row.m.loom}: the loom's own route on its worksheet is used.`),
              row.req && h("p", null, `${row.m.routeFt} ft route${row.req.slackPct ? ` + ${row.req.slackPct}% slack` : ""} + 2 \xD7 ${row.req.loopFt} ft loops = ${row.req.exact} ft \u2192 needs ${row.req.need} ft. Suggested stock ${row.stock.ft} ft (${eng_exports.venueroute.STOCK_NAME[row.cls]}).`, row.m.estimate ? h("em", { className: "glp-faint" }, " Estimate: draw the route or measure on site to firm it up.") : null),
              h("label", { className: "glp-row" }, h("input", { type: "checkbox", checked: row.locked, onChange: (e) => commit(`${e.target.checked ? "Lock" : "Unlock"} the length of ${row.tag}`, (x2) => eng_exports.venueroute.setLengthLock(x2, row.id, e.target.checked), ["signal"]) }), "Lock this cable's length (route updates never change it)")
            )
          ) : h("p", { className: "glp-faint" }, "Pick a cable to see and draw its route.")
        )
      )
    );
  }
  var prodHref2 = (slug, p) => q(slug, p);
  function VenueMini({ f, row, adding, onAdd }) {
    const P2 = f.venue?.pieces ?? [];
    const pts3 = row.m.pts3 ?? [];
    const xs = [...P2.flatMap((p) => [p.x - (p.w ?? 2) / 2, p.x + (p.w ?? 2) / 2]), ...pts3.map((p) => p[0])];
    const ys = [...P2.flatMap((p) => [p.y - (p.d ?? 2) / 2, p.y + (p.d ?? 2) / 2]), ...pts3.map((p) => p[1])];
    if (!xs.length) return h("p", { className: "glp-faint" }, "The venue plan has nothing in it yet.");
    const pad2 = 10;
    const x0 = Math.min(...xs) - pad2, x1 = Math.max(...xs) + pad2, y0 = Math.min(...ys) - pad2, y1 = Math.max(...ys) + pad2;
    const W = 420;
    const s = W / Math.max(1, x1 - x0);
    const H = Math.max(160, Math.min(460, (y1 - y0) * s));
    const sy = H / Math.max(1, y1 - y0);
    const k = Math.min(s, sy);
    const X = (x2) => (x2 - x0) * k, Y = (y) => (y - y0) * k;
    const ends = /* @__PURE__ */ new Set([row.m.a?.piece?.id, row.m.b?.piece?.id]);
    const click = (e) => {
      if (!adding) return;
      const r = e.currentTarget.getBoundingClientRect();
      onAdd({ x: Math.round(((e.clientX - r.left) / k + x0) * 10) / 10, y: Math.round(((e.clientY - r.top) / k + y0) * 10) / 10 });
    };
    return h(
      "svg",
      { className: "gle-venue", width: W, height: (y1 - y0) * k, viewBox: `0 0 ${W} ${(y1 - y0) * k}`, onClick: click, "data-adding": adding || void 0, role: "img", "aria-label": `Venue plan with the route of ${row.tag}` },
      P2.map((p) => h(
        "g",
        { key: p.id, "data-end": ends.has(p.id) || void 0 },
        h("rect", { x: X(p.x - (p.w ?? 2) / 2), y: Y(p.y - (p.d ?? 2) / 2), width: Math.max(3, (p.w ?? 2) * k), height: Math.max(3, (p.d ?? 2) * k), rx: 2 }),
        (p.w ?? 2) * k > 30 || ends.has(p.id) ? h("text", { x: X(p.x), y: Y(p.y) - Math.max(3, (p.d ?? 2) * k) / 2 - 3, textAnchor: "middle" }, p.name) : null
      )),
      pts3.length > 1 && h("polyline", { className: "gle-route", points: pts3.map((p) => `${X(p[0])},${Y(p[1])}`).join(" "), "data-est": row.m.estimate || void 0 }),
      (eng_exports.venueroute.cableRoute(f, row.id)?.pts ?? []).map((p, i) => h("circle", { key: i, cx: X(p.x), cy: Y(p.y), r: 4, className: "gle-wp" }))
    );
  }
  function Looms({ focus }) {
    const f = useFile();
    const looms = useMemo(() => eng_exports.looms.loomSummary(f), [f]);
    const cand = useMemo(() => eng_exports.looms.loomCandidates(f), [f]);
    const xdBad = useMemo(() => eng_exports.looms.xdFindings(f), [f]);
    const [sel, setSel] = useState(focus || looms[0]?.id || null);
    const [pick2, setPick] = useState(() => /* @__PURE__ */ new Set());
    const [form, setForm] = useState({ code: "", name: "", caseId: "" });
    const L = looms.find((l) => l.id === sel) ?? null;
    const cases = (f.truck?.cases ?? []).map((k) => [k.id, eng_exports.looms.caseLabel(f, k.id)]);
    const groups = useMemo(() => eng_exports.looms.xdGroups(f), [f]);
    const xdOfC = (c) => eng_exports.looms.xdOf(f, c);
    const togglePick = (id) => setPick((s) => {
      const n = new Set(s);
      const grp = eng_exports.looms.xdGroupOf(f, id) ?? [id];
      const on = !n.has(id);
      for (const x2 of grp) on ? n.add(x2) : n.delete(x2);
      return n;
    });
    const run = (label2, fn) => tryCommit(label2, fn, ["signal", "truck", "led"]);
    const create = () => {
      const res = run("New loom", (x2) => eng_exports.looms.createLoom(x2, { ...form, cableIds: [...pick2] }));
      if (res && !res.error) {
        toast(`Loom created with ${res.added.length} cable(s)${res.byXdRule ? `; ${res.byXdRule} joined by the XD rule` : ""}.`);
        setSel(res.id);
        setPick(/* @__PURE__ */ new Set());
        setForm({ code: "", name: "", caseId: "" });
      }
    };
    const nextCode2 = useMemo(() => eng_exports.ids.nextCode(structuredClone({ engineering: f.engineering, looms: f.looms }), "loom"), [f]);
    return F2(
      h("p", { className: "glp-faint" }, "Looms here are the same looms as the loom worksheets (route, stock and issued sheets live there). Member codes are given once and never renumbered. Wall-mounted XD boxes: all etherCON data cables of one XD are one loom and travel in one case."),
      xdBad.length ? h("div", { className: "gle-warn glp-row" }, `${xdBad.length} XD loom issue(s): ${xdBad.map((x2) => x2.title).join("; ")}.`, h("span", { className: "glp-sp" }), h(Btn, { small: true, onClick: () => {
        const r = run("Apply the XD loom rule", (x2) => eng_exports.looms.applyXdRule(x2));
        toast(`${r ?? 0} cable(s) joined their XD loom.`);
      } }, "Apply XD rule")) : null,
      h(
        "div",
        { className: "gle-split" },
        h(
          "div",
          null,
          h("h3", null, `Looms (${looms.length})`),
          looms.length ? h(
            "table",
            { className: "glp-table" },
            h("thead", null, h("tr", null, h("th", null, "Loom"), h("th", null, "Scope"), h("th", null, "Cables"), h("th", null, "Longest"), h("th", null, "Case"))),
            h("tbody", null, looms.map((l) => h(
              "tr",
              { key: l.id, "data-sel": sel === l.id || void 0, onClick: () => setSel(l.id), style: { cursor: "pointer" } },
              h("td", null, h("strong", null, l.code), l.name ? ` \xB7 ${l.name}` : "", l.xds.length ? F2(" ", h(Pill, { tone: "info", title: "One loom per wall-mounted XD" }, l.xds.join(", "))) : null, l.issued ? h(Pill, { tone: "ok" }, `issued \xD7${l.issued}`) : null),
              h("td", null, l.scope),
              h("td", null, l.count, l.other ? h("small", { className: "glp-faint" }, ` +${l.other} other`) : null, l.missing ? h(Pill, { tone: "bad" }, `${l.missing} missing`) : null),
              h("td", null, l.longest != null ? `${l.longest} ft` : "\u2014"),
              h("td", { onClick: (e) => e.stopPropagation() }, h(Select, { value: l.caseId ?? "", "aria-label": `Case for ${l.code}`, onChange: (v) => run(`Case for loom ${l.code}`, (x2) => eng_exports.looms.setLoomCase(x2, l.id, v || null)), options: [["", "\u2014 no case \u2014"], ...cases] }))
            )))
          ) : h(Empty, { title: "No looms yet" }, "Tick cables on the right and create a loom."),
          L && h(LoomDetail, { f, L, run, pick: pick2, setPick })
        ),
        h(
          "div",
          { className: "gle-side" },
          h("h3", null, "Cables not in a loom"),
          cand.length ? h("div", { className: "gle-scroll gle-cand" }, cand.map((c) => {
            const xd = xdOfC(c);
            return h(
              "label",
              { key: c.id, className: "glp-row" },
              h("input", { type: "checkbox", checked: pick2.has(c.id), onChange: () => togglePick(c.id) }),
              h("strong", null, c.cable_tag),
              h("span", { className: "glp-dim" }, ` ${eng_exports.model.portName(f, c.source_port_id)} \u2192 ${eng_exports.model.portName(f, c.destination_port_id)}`),
              xd ? h(Pill, { tone: "info", title: "Ticking one ticks the whole XD" }, `${f.devices[xd].label} \xD7${groups.get(xd).length}`) : null
            );
          })) : h("p", { className: "glp-faint" }, "Every external cable is in a loom."),
          h(
            "div",
            { className: "gle-form" },
            h("label", null, "Code", h("input", { value: form.code, placeholder: nextCode2, onChange: (e) => setForm({ ...form, code: e.target.value }) })),
            h("label", null, "Name", h("input", { value: form.name, placeholder: "e.g. Upstage data", onChange: (e) => setForm({ ...form, name: e.target.value }) })),
            h("label", null, "Case", h(Select, { value: form.caseId, onChange: (v) => setForm({ ...form, caseId: v }), options: [["", "\u2014 no case \u2014"], ...cases] }))
          ),
          h(
            "div",
            { className: "glp-row" },
            h(Btn, { primary: true, small: true, disabled: !pick2.size, onClick: create }, `New loom from ${pick2.size} cable(s)`),
            L && h(Btn, { small: true, disabled: !pick2.size, onClick: () => {
              const r = run(`Add to loom ${L.code}`, (x2) => eng_exports.looms.addToLoom(x2, L.id, [...pick2]));
              if (r && !r.error) setPick(/* @__PURE__ */ new Set());
            } }, `Add to ${L.code}`)
          )
        )
      )
    );
  }
  function LoomDetail({ f, L, run }) {
    const [edit, setEdit] = useState(null);
    return h(
      "div",
      { className: "gle-card" },
      h(
        "div",
        { className: "glp-row" },
        h("h3", null, L.code, L.name ? ` \xB7 ${L.name}` : ""),
        h("span", { className: "glp-sp" }),
        h(Link, { to: loomSheetHref(L.id), className: "glp-btn", "data-small": true }, "Open worksheet (route, stock, issue)"),
        h(Btn, { small: true, onClick: () => setEdit({ code: L.code, name: L.name }) }, "Rename"),
        h(Btn, { small: true, danger: true, disabled: !!L.issued, title: L.issued ? "Issued looms are kept" : void 0, onClick: () => run(`Delete loom ${L.code}`, (x2) => eng_exports.looms.deleteLoom(x2, L.id)) }, "Delete")
      ),
      edit && h(
        "div",
        { className: "gle-form glp-row" },
        h("label", null, "Code", h("input", { value: edit.code, disabled: !!L.issued, onChange: (e) => setEdit({ ...edit, code: e.target.value }) })),
        h("label", null, "Name", h("input", { value: edit.name, onChange: (e) => setEdit({ ...edit, name: e.target.value }) })),
        h(Btn, { small: true, primary: true, onClick: () => {
          const r = run(`Rename loom ${L.code}`, (x2) => eng_exports.looms.editLoom(x2, L.id, edit));
          if (r && !r.error) setEdit(null);
        } }, "Save"),
        h(Btn, { small: true, onClick: () => setEdit(null) }, "Cancel")
      ),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, h("th", null, "Leg"), h("th", null, "Cable"), h("th", null, "From \u2192 To"), h("th", null, "Length"), h("th", null, ""))),
        h("tbody", null, L.members.map(({ m, c }) => h(
          "tr",
          { key: m.id },
          h("td", null, m.code ?? "\u2014"),
          h("td", null, c ? h("strong", null, c.cable_tag) : h(Pill, { tone: "bad" }, `${m.snap?.tag ?? "?"} missing`)),
          h("td", { className: "glp-dim" }, c ? `${eng_exports.model.portName(f, c.source_port_id)} \u2192 ${eng_exports.model.portName(f, c.destination_port_id)}` : m.snap?.fromTxt ?? ""),
          h("td", null, c ? fmtLen(eng_exports.wiring.lengthFt(c)) : "\u2014"),
          h("td", null, h(Btn, { small: true, onClick: () => run(`Remove from loom ${L.code}`, (x2) => eng_exports.looms.removeFromLoom(x2, L.id, m.ref.id)), title: eng_exports.looms.xdOf(f, c ?? {}) ? "Removes the whole XD group" : void 0 }, "Remove"))
        )))
      ),
      L.other ? h("p", { className: "glp-faint" }, `${L.other} breakout, motor or spare member(s) are managed on the worksheet.`) : null
    );
  }
  function Cases() {
    const f = useFile();
    const inv = useMemo(() => eng_exports.cases.inventory(f), [f]);
    const sum = useMemo(() => eng_exports.cases.packSummary(f), [f]);
    const [form, setForm] = useState({ name: "", code: "", w: "", d: "", h: "", lb: "", useCaddy: false });
    const [pick2, setPick] = useState(() => /* @__PURE__ */ new Set());
    const [into, setInto] = useState("");
    const cases = inv.cases.map((k) => [k.id, k.label]);
    const run = (label2, fn) => tryCommit(label2, fn, ["truck", "signal", "binder"]);
    const toggle = (id) => setPick((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
    const where = (k) => k.place ? `${k.place.truckName} \xB7 stack ${k.place.stack} \xB7 level ${k.place.level}` : "not on a truck";
    return F2(
      h(
        "div",
        { className: "glp-row gle-tools" },
        h(Stat, { n: `${sum.placed}/${sum.cases}`, label: "cases on a truck" }),
        h(Stat, { n: `${sum.inCase}/${sum.external}`, label: "external cables in a case" }),
        h(Stat, { n: sum.loomsNoCase, label: "looms with no case" }),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, onClick: () => download(`${f.show.name} pack list.csv`, eng_exports.cases.packCsv(f)) }, "Export pack list CSV"),
        h(Link, { to: href("truck", "pack"), className: "glp-btn", "data-small": true }, "Pack the truck")
      ),
      h("p", { className: "glp-faint" }, "Cases are the Truck pack's own cases; packing them onto a truck stays in Truck pack. Internal rack wiring travels in its rack. A cable in a loom goes in the loom's case."),
      h(
        "div",
        { className: "gle-split" },
        h(
          "div",
          null,
          h("h3", null, `Cases (${inv.cases.length})`),
          inv.cases.length ? inv.cases.map((k) => h(
            "div",
            { key: k.id, className: "gle-card", "data-case": k.id },
            h(
              "div",
              { className: "glp-row" },
              h("strong", null, k.label),
              h("span", { className: "glp-dim" }, ` ${k.size.filter(Boolean).join(" \xD7 ")} in${k.lb ? ` \xB7 ${k.lb} lb` : ""}`),
              h("span", { className: "glp-sp" }),
              h(Pill, { tone: k.place ? "ok" : "warn" }, where(k)),
              k.eng && !k.place && !k.cables.length && !k.looms.length ? h(Btn, { small: true, danger: true, onClick: () => run(`Delete case ${k.label}`, (x2) => eng_exports.cases.deleteCase(x2, k.id)) }, "Delete") : null
            ),
            k.looms.length ? h("div", null, "Looms: ", k.looms.map((l) => h(Link, { key: l.id, to: q("looms", { tab: "looms", loom: l.id }), className: "glp-link" }, `${l.code} `))) : null,
            k.cables.length ? h("div", { className: "glp-dim" }, `${k.cables.length} cable(s): ${k.cables.map((c) => c.tag).join(", ")}`) : !k.looms.length ? h("div", { className: "glp-faint" }, "Empty") : null
          )) : h(Empty, { title: "No cases yet" }, "Add a cable case on the right, or in Truck pack."),
          inv.orphans.length ? h("p", { className: "gle-warn" }, `${inv.orphans.length} cable(s) point at a case that is gone: ${inv.orphans.map((c) => c.tag).join(", ")}.`) : null
        ),
        h(
          "div",
          { className: "gle-side" },
          h("h3", null, `External cables in no case (${inv.loose.length})`),
          inv.loose.length ? F2(
            h("div", { className: "gle-scroll gle-cand" }, inv.loose.map((c) => h("label", { key: c.id, className: "glp-row" }, h("input", { type: "checkbox", checked: pick2.has(c.id), onChange: () => toggle(c.id) }), h("strong", null, c.tag), c.loom ? h(Pill, { tone: "info" }, `loom ${c.loom}`) : null))),
            h(
              "div",
              { className: "glp-row" },
              h(Select, { value: into, onChange: setInto, "aria-label": "Case", options: [["", "\u2014 pick a case \u2014"], ...cases] }),
              h(Btn, { small: true, primary: true, disabled: !pick2.size || !into, onClick: () => {
                const r = run("Put cables in a case", (x2) => eng_exports.cases.setCableCase(x2, [...pick2], into));
                if (r && !r.error) {
                  toast(`${r.changed.length} cable(s) in the case${r.skipped.length ? `; ${r.skipped.length} travel with their loom (${r.skipped.map((s) => s.tag).join(", ")})` : ""}.`);
                  setPick(/* @__PURE__ */ new Set());
                }
              } }, `Put ${pick2.size} in case`)
            )
          ) : h("p", { className: "glp-faint" }, "Every external cable is in a case."),
          h("h3", null, "New cable case"),
          h(
            "div",
            { className: "gle-form" },
            h("label", null, "Name", h("input", { value: form.name, placeholder: "e.g. Upstage cable", onChange: (e) => setForm({ ...form, name: e.target.value }) })),
            h("label", null, "Code", h("input", { value: form.code, placeholder: "next CASE number", onChange: (e) => setForm({ ...form, code: e.target.value }) })),
            h("label", { className: "glp-row" }, h("input", { type: "checkbox", checked: form.useCaddy, onChange: (e) => setForm({ ...form, useCaddy: e.target.checked }) }), `App caddy size (${eng_exports.cases.CADDY.w} \xD7 ${eng_exports.cases.CADDY.d} \xD7 ${eng_exports.cases.CADDY.h} in, ${eng_exports.cases.CADDY.lb} lb)`),
            !form.useCaddy && F2(
              h("label", null, "W in", h("input", { type: "number", min: 1, value: form.w, onChange: (e) => setForm({ ...form, w: e.target.value }) })),
              h("label", null, "D in", h("input", { type: "number", min: 1, value: form.d, onChange: (e) => setForm({ ...form, d: e.target.value }) })),
              h("label", null, "H in", h("input", { type: "number", min: 1, value: form.h, onChange: (e) => setForm({ ...form, h: e.target.value }) })),
              h("label", null, "Weight lb", h("input", { type: "number", min: 0, value: form.lb, placeholder: "optional", onChange: (e) => setForm({ ...form, lb: e.target.value }) }))
            )
          ),
          h(Btn, { small: true, primary: true, onClick: () => {
            const r = run(`New case ${form.name}`, (x2) => eng_exports.cases.createCase(x2, form));
            if (r && !r.error) {
              toast(`Case ${r.code} added. Pack it onto a truck in Truck pack.`);
              setForm({ name: "", code: "", w: "", d: "", h: "", lb: "", useCaddy: false });
            }
          } }, "Add case")
        )
      )
    );
  }

  // src/production/ui/eng/exports.js
  var MIME = { pdf: "application/pdf", html: "text/html", csv: "text/csv", json: "application/json", zip: "application/zip", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
  function save2(name, data) {
    const ext = name.split(".").pop();
    try {
      download(name, data instanceof Uint8Array ? new Blob([data], { type: MIME[ext] }) : data, MIME[ext] ?? "text/plain");
    } catch (e) {
      toast(`Could not save ${name}: ${e.message}`, true);
    }
  }
  var appBase = () => location.href.split("#")[0];
  function ExportsView() {
    const f = useFile();
    const st = useMemo(() => eng_exports.exports.revStamp(f), [f]);
    const revs = f.engineering?.revisions ?? [];
    const [revNo, setRevNo] = useState(revs.at(-1)?.no ?? null);
    const run = (fn) => () => {
      try {
        const x2 = getFile();
        const s = eng_exports.exports.revStamp(x2);
        fn(x2, eng_exports.exports.fileBase(x2, s));
      } catch (e) {
        toast(e.message || String(e), true);
      }
    };
    const ext = (x2) => Object.values(x2.cables).filter((c) => eng_exports.model.cableKind(x2, c).kind === "external");
    const row = (name, note, buttons) => h("tr", null, h("td", null, h("strong", null, name), note ? h("div", { className: "glp-faint" }, note) : null), h("td", { className: "gle-actions" }, buttons.map(([label2, fn]) => h(Btn, { key: label2, small: true, onClick: run(fn) }, label2))));
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Engineering"), h("h2", null, "Exports & labels")), h("span", { className: "glp-sp" }), h(Link, { to: q("revisions"), className: "glp-btn", "data-small": true }, "Revisions")),
      h(
        "div",
        { className: "gle-card", "data-draft": st.draft || void 0 },
        h("div", { className: "glp-row" }, "Files are stamped ", h(Pill, { tone: st.draft ? "warn" : "ok" }, st.revision), h("span", { className: "glp-dim" }, ` and named \u2026_${st.tag}`)),
        st.draft ? h("p", { className: "glp-faint" }, st.no ? "There are changes since the last issued revision, so every page says DRAFT. Issue a revision first if these files are going out." : "No engineering revision has been issued, so every page says DRAFT.", " ", h(Link, { to: q("revisions"), className: "glp-link" }, "Issue a revision")) : null
      ),
      h("h3", null, "Whole show"),
      h("table", { className: "glp-table gle-exports" }, h(
        "tbody",
        null,
        row("Show engineering package", "Summary, findings, every cable schedule, looms, lengths, cases and truck, patch panels, inventory, network, revisions. PDF with page numbers; HTML adds rack elevations and prints from the browser.", [["PDF", (x2, b) => save2(`${b}_package.pdf`, eng_exports.exports.showPdf(x2))], ["HTML (print)", (x2, b) => save2(`${b}_package.html`, eng_exports.exports.showHtml(x2))]]),
        row("Workbook", "One sheet each: summary, external, internal, looms, lengths, cases, inventory, network, labels, findings, revisions.", [["XLSX", (x2, b) => save2(`${b}.xlsx`, eng_exports.exports.showWorkbook(x2))]]),
        row("Schedules", "Plain CSV for other tools.", [["External CSV", (x2, b) => save2(`${b}_external.csv`, eng_exports.files.csv(eng_exports.docs.cableRows(x2, ext(x2))))], ["Looms CSV", (x2, b) => save2(`${b}_looms.csv`, eng_exports.files.csv(eng_exports.exports.loomRows(x2)))], ["Pack list CSV", (x2, b) => save2(`${b}_pack-list.csv`, eng_exports.files.csv(eng_exports.exports.packRows(x2)))], ["Lengths CSV", (x2, b) => save2(`${b}_lengths.csv`, eng_exports.files.csv(eng_exports.exports.lengthRows(x2)))]]),
        row("Engineering data", "The records themselves (equipment, ports, cables, racks, panels, looms, cases, revisions) for backup or another tool.", [["JSON", (x2, b) => save2(`${b}_data.json`, eng_exports.exports.showJson(x2))]]),
        row("Everything", "All of the above plus labels (PDF and CSV) and SVG drawings of every rack and panel, in one ZIP.", [["ZIP", (x2) => {
          const z = eng_exports.exports.showZip(x2, { base: qrBase() });
          save2(z.name, z.data);
        }]])
      )),
      h("h3", null, "As issued"),
      revs.length ? h(
        "div",
        { className: "glp-row" },
        h(Select, { value: String(revNo ?? ""), "aria-label": "Issued revision", onChange: (v) => setRevNo(+v), options: revs.map((r) => [String(r.no), `${r.label} \xB7 ${new Date(r.issuedAt).toLocaleString()}`]).reverse() }),
        h(Btn, { small: true, onClick: run((x2) => {
          const p = eng_exports.exports.issuedSchedulePdf(x2, revNo);
          if (p) save2(`${eng_exports.exports.fileBase(x2, { tag: `Rev${revNo}-issued` })}_cable-schedule.pdf`, p);
        }) }, "Cable schedule PDF"),
        h(Btn, { small: true, onClick: run((x2) => {
          const r = eng_exports.exports.issuedScheduleRows(x2, revNo);
          if (r) save2(`${eng_exports.exports.fileBase(x2, { tag: `Rev${revNo}-issued` })}_cable-schedule.csv`, eng_exports.files.csv(r.rows));
        }) }, "CSV"),
        h("span", { className: "glp-faint" }, "From the frozen snapshot of that revision; later edits are not in it.")
      ) : h("p", { className: "glp-faint" }, "Nothing issued yet. Issued revisions are kept frozen, and their cable schedule can be exported here exactly as issued."),
      h("h3", null, "Labels"),
      h(Labels),
      h("h3", null, "Per rack and panel"),
      h("p", { className: "glp-faint" }, "Each rack has its own package (elevations, schedules, panels, verification sheet) on its Docs tab; each patch panel has drawings, schedule and an ID strip."),
      h("div", { className: "glp-row" }, Object.values(f.racks).map((r) => h(Link, { key: r.id, to: q("rack", { r: r.id, tab: "docs" }), className: "glp-btn", "data-small": true }, `${eng_exports.model.rackCode(r)} docs`)))
    );
  }
  var QR_KEY = "genlock.eng.qrBase";
  var qrBase = () => loadJson(QR_KEY, null) ?? appBase();
  function Labels() {
    const f = useFile();
    const [kinds, setKinds] = useState(["cable"]);
    const [layout, setLayout] = useState("sheet30");
    const [qr, setQr] = useState("link");
    const [base, setBase] = useState(qrBase());
    const [filter, setFilter] = useState("");
    const flt = filter.trim() ? (code) => String(code).toLowerCase().includes(filter.trim().toLowerCase()) : null;
    const labels = useMemo(() => eng_exports.labels.buildLabels(f, { kinds, qr, base, filter: flt }), [f, kinds, qr, base, filter]);
    const tog = (k) => setKinds((ks) => ks.includes(k) ? ks.filter((x2) => x2 !== k) : [...ks, k]);
    const st = eng_exports.exports.revStamp(f);
    const b = eng_exports.exports.fileBase(f, st);
    return h(
      "div",
      { className: "gle-labels" },
      h("div", { className: "glp-row gle-tools" }, Object.entries(eng_exports.labels.KINDS).map(([k, n]) => h("label", { key: k, className: "glp-row" }, h("input", { type: "checkbox", checked: kinds.includes(k), onChange: () => tog(k) }), n))),
      h(
        "div",
        { className: "gle-form" },
        h("label", null, "Layout", h(Select, { value: layout, onChange: setLayout, options: Object.entries(eng_exports.labels.LAYOUTS).map(([k, v]) => [k, v.name]) })),
        h("label", null, "QR code", h(Select, { value: qr, onChange: setQr, options: [["link", "Link that opens the record in GENLOCK"], ["code", "Code only (GENLOCK C-101)"], ["none", "No QR"]] })),
        qr === "link" && h("label", null, "Link address", h("input", { value: base, onChange: (e) => setBase(e.target.value), onBlur: () => saveJson(QR_KEY, base) })),
        h("label", null, "Only codes containing", h("input", { value: filter, placeholder: "e.g. C-1 or R01", onChange: (e) => setFilter(e.target.value) }))
      ),
      qr === "link" && /claude\.ai|claudeusercontent|localhost|127\.0\.0\.1/.test(base) ? h("p", { className: "gle-warn" }, 'This link address only works on this computer or inside claude.ai. For labels crew will scan, use the address where GENLOCK is published, or pick "Code only".') : null,
      h(
        "div",
        { className: "glp-row" },
        h("strong", null, `${labels.length} label(s)`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, primary: true, disabled: !labels.length, onClick: () => save2(`${b}_labels_${layout}.pdf`, eng_exports.labels.labelsPdf(getFile(), labels, layout)) }, "PDF"),
        h(Btn, { small: true, disabled: !labels.length, onClick: () => save2(`${b}_labels.html`, eng_exports.labels.labelsHtml(getFile(), labels)) }, "HTML (print)"),
        h(Btn, { small: true, disabled: !labels.length, onClick: () => save2(`${b}_labels.csv`, eng_exports.files.csv(eng_exports.labels.labelsCsv(labels))) }, "CSV for label printers")
      ),
      labels.length ? h("div", { className: "gle-lprev" }, labels.slice(0, 6).map((l, i) => h(
        "div",
        { key: i, className: "gle-lbl" },
        h("div", null, h("b", null, l.title, l.end ? h("small", null, ` ${l.end}`) : null), l.sub ? h("div", null, l.sub) : null, l.lines.map((t, j) => h("div", { key: j, className: "gle-lm" }, t))),
        l.qr ? h("div", { className: "gle-lqr", title: l.qr, dangerouslySetInnerHTML: { __html: eng_exports.qr.qrSvg(l.qr, { px: 2, margin: 2 }) } }) : null
      ))) : h(Empty, { title: "No labels for this selection" }, "Tick a kind of label or clear the filter.")
    );
  }
  function ScanView() {
    const f = useFile();
    const Q = useQuery();
    const sid = Q.get("s");
    const code = Q.get("c") ?? "";
    const [other, setOther] = useState(null);
    const same = !sid || sid === f.show?.id;
    useEffect(() => {
      if (same) return;
      A().listShows?.().then((ls) => setOther(ls.find((s) => s.id === sid) ?? { missing: true })).catch(() => setOther({ missing: true }));
    }, [sid, same]);
    if (!same) return F2(
      h("div", { className: "glp-head" }, h("h2", null, `Label ${code}`)),
      h("p", { className: "gle-warn" }, other?.missing ? `This label belongs to a show that is not in this browser's library. Open that show here first, then scan again.` : `This label belongs to "${other?.name ?? "\u2026"}", not the open show (${f.show?.name}). Open that show from the show menu, then scan again.`)
    );
    const hits = eng_exports.labels.resolveCode(f, code);
    const finder = h(
      "form",
      { className: "glp-row", onSubmit: (e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get("code");
        if (v) location.hash = q("scan", { c: String(v).trim() });
      } },
      h("input", { name: "code", placeholder: "Type a code: C-101, L-001-02, CASE-001, R01", defaultValue: code, key: code, "aria-label": "Label code" }),
      h(Btn, { small: true, type: "submit" }, "Find")
    );
    const go2 = (hit) => {
      if (hit.kind === "cable") return [["Trace", q("trace", { c: hit.id })], ["Edit", (() => {
        const c = f.cables[hit.id];
        const k = eng_exports.model.cableKind(f, c);
        return k.kind === "internal" ? q("rack", { r: k.rackId, tab: "wiring", c: c.id }) : q("cabling", { c: c.id });
      })()]];
      if (hit.kind === "loom") return [["Loom", q("looms", { tab: "looms", loom: hit.id })]];
      if (hit.kind === "case") return [["Cases & truck", q("looms", { tab: "cases" })]];
      if (hit.kind === "rack") return [["Rack", q("rack", { r: hit.id })]];
      if (hit.kind === "panel") return [["Patch panel", q("patch", { p: hit.id })]];
      return [];
    };
    const describe2 = (hit) => {
      if (hit.kind === "cable") {
        const c = f.cables[hit.id];
        const d = eng_exports.wiring.describe(f, c);
        return [`${eng_exports.model.portLocation(f, c.source_port_id)} \u2192 ${eng_exports.model.portLocation(f, c.destination_port_id)}`, [d.signalName, d.spec, eng_exports.wiring.lengthFt(c) != null ? `${eng_exports.wiring.lengthFt(c)} ft` : "no length", c.loom ? `loom ${c.loom}` : "", `status ${d.state}`].filter(Boolean).join(" \xB7 ")];
      }
      if (hit.kind === "loom") {
        const L = f.looms[hit.id];
        return [`${L.name ?? ""}`, `${eng_exports.looms.cableMembers(L).length} legs \xB7 ${L.caseId ? eng_exports.looms.caseLabel(f, L.caseId) : "no case"}`];
      }
      if (hit.kind === "case") {
        const pl = eng_exports.cases.placementOf(f, hit.id);
        return [eng_exports.looms.caseLabel(f, hit.id), pl ? `${pl.truckName} \xB7 stack ${pl.stack} \xB7 level ${pl.level}` : "not on a truck"];
      }
      if (hit.kind === "rack") {
        const r = f.racks[hit.id];
        return [r.name, `${r.ru} RU \xB7 ${r.zone ?? ""}`];
      }
      if (hit.kind === "panel") {
        const p = f.patchPanels[hit.id];
        return [p.name ?? "", `${(p.connectors ?? []).length} positions`];
      }
      return [];
    };
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Label"), h("h2", null, code || "Find a label"))),
      finder,
      !code ? h("p", { className: "glp-faint" }, "Scanning a label's QR code opens this page with the code filled in.") : hits.length ? hits.map((hit, i) => h(
        "div",
        { key: i, className: "gle-card" },
        h("div", { className: "glp-row" }, h(Pill, { tone: "info" }, hit.kind), h("strong", null, hit.code), hit.loom ? h("span", { className: "glp-dim" }, ` in loom ${hit.loom}`) : null),
        describe2(hit).filter(Boolean).map((t, j) => h("div", { key: j, className: j ? "glp-dim" : null }, t)),
        h("div", { className: "glp-row" }, go2(hit).map(([n, to]) => h(Link, { key: n, to, className: "glp-btn", "data-small": true, "data-primary": true }, n)))
      )) : h(Empty, { title: `${code} is not in ${f.show?.name}` }, "It may have been renumbered or removed since the label was printed. Check the revision history.")
    );
  }

  // src/production/ui/eng/crew.js
  var TONE = { PLANNED: "info", ASSIGNED: "info", PACKED: "info", PULLED: "warn", PATCHED: "warn", TESTED: "warn", VERIFIED: "ok", STRUCK: "info", RETURNED: "ok" };
  function act(label2, fn) {
    let probe;
    try {
      probe = fn(structuredClone(getFile()));
    } catch (e) {
      probe = { error: e.message };
    }
    if (probe?.error) {
      toast(probe.error, true);
      return probe;
    }
    return commit(label2, fn, ["signal", "crew", "binder"]).result;
  }
  function CrewView() {
    const f = useFile();
    const Q = useQuery();
    const [me, setMeState] = useState(whoAmI());
    const [flt, setFlt] = useState(() => ({ q: Q.get("c") ? "" : "", status: "", crew: "", location: "", rack: "", signal: "", loom: "", case: "", kind: Q.get("kind") || "" }));
    const [focus, setFocus] = useState(Q.get("c") || null);
    const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
    useEffect(() => {
      const on = () => setOnline(true), off = () => setOnline(false);
      addEventListener("online", on);
      addEventListener("offline", off);
      return () => {
        removeEventListener("online", on);
        removeEventListener("offline", off);
      };
    }, []);
    const qc = Q.get("c");
    useEffect(() => {
      if (qc) setFocus(qc);
    }, [qc]);
    const list = useMemo(() => eng_exports.crew.tasks(f, focus ? {} : flt), [f, flt, focus]);
    const shown = focus ? list.filter((t) => t.id === focus) : list;
    const opts = useMemo(() => eng_exports.crew.filterOptions(f), [f]);
    const prog = eng_exports.crew.progress(f);
    const rev = eng_exports.crew.crewRevision(f);
    const set2 = (k) => (v) => setFlt({ ...flt, [k]: v });
    const saveMe = (v) => {
      setMeState(v);
      setMe(v);
    };
    return h(
      "div",
      { className: "gle-crew" },
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Crew"), h("h2", null, "Patch & deployment")),
        h("span", { className: "glp-sp" }),
        h(Pill, { tone: online ? "ok" : "warn", title: online ? "Changes are saved on this device as you go and sync with the show when connected." : "Offline: changes are saved on this device and sync when the connection returns." }, online ? "Online" : "Offline \xB7 saved on this device")
      ),
      h(
        "div",
        { className: "gle-crew-top" },
        h("label", null, "Your name", h("input", { value: me, placeholder: "Needed to record who did what", onChange: (e) => saveMe(e.target.value), "aria-label": "Your name" })),
        h("div", { className: "glp-faint" }, rev ? `Working from ${rev.label} (${rev.kind}), issued ${new Date(rev.issuedAt).toLocaleString()}. Cards marked CHANGED differ from it; check with engineering.` : "No revision has been published to crew yet: these are working-copy instructions."),
        h("div", { className: "glp-faint" }, `${prog.total} cables \xB7 ` + eng_exports.wiring.WORKFLOW.filter((s) => prog.by[s]).map((s) => `${prog.by[s]} ${s.toLowerCase()}`).join(" \xB7 ") + (prog.faults ? ` \xB7 ${prog.faults} fault` : ""))
      ),
      focus ? h("div", { className: "glp-row" }, h(Btn, { onClick: () => {
        setFocus(null);
        location.hash = q("crew");
      } }, "\u2039 All tasks")) : h(
        "details",
        { className: "gle-crew-filters", open: !!Object.values(flt).some(Boolean) || void 0 },
        h("summary", null, "Filters"),
        h(
          "div",
          { className: "gle-form" },
          h("label", null, "Search", h("input", { value: flt.q, placeholder: "C-101, signal, place", onChange: (e) => set2("q")(e.target.value) })),
          h("label", null, "Status", h(Select, { value: flt.status, onChange: set2("status"), options: [["", "Any"], ...eng_exports.wiring.WORKFLOW.map((s) => [s, s]), ["FAULT", "FAULT"]] })),
          h("label", null, "Crew member", h(Select, { value: flt.crew, onChange: set2("crew"), options: [["", "Anyone"], ...me ? [[me, `Me (${me})`]] : [], ...opts.crew.filter((c) => c !== me).map((c) => [c, c])] })),
          h("label", null, "Location", h(Select, { value: flt.location, onChange: set2("location"), options: [["", "Anywhere"], ...opts.locations.map((z) => [z, z])] })),
          h("label", null, "Rack", h(Select, { value: flt.rack, onChange: set2("rack"), options: [["", "Any"], ...opts.racks] })),
          h("label", null, "Signal", h(Select, { value: flt.signal, onChange: set2("signal"), options: [["", "Any"], ...opts.signals] })),
          h("label", null, "Loom", h(Select, { value: flt.loom, onChange: set2("loom"), options: [["", "Any"], ...opts.looms] })),
          h("label", null, "Case", h(Select, { value: flt.case, onChange: set2("case"), options: [["", "Any"], ...opts.cases] })),
          h("label", null, "Cables", h(Select, { value: flt.kind, onChange: set2("kind"), options: [["", "Internal and external"], ["external", "External only"], ["internal", "Internal only"]] }))
        )
      ),
      shown.length ? shown.map((t) => h(Task, { key: t.id, t, me, open: !!focus })) : h(Empty, { title: "No tasks match" }, "Clear a filter to see more.")
    );
  }
  function Task({ t, me, open }) {
    const [rep, setRep] = useState(null);
    const [note, setNote] = useState("");
    const run = (label2, fn, ok) => {
      const r = act(label2, fn);
      if (r && !r.error && ok) toast(ok);
      return r;
    };
    return h(
      "article",
      { className: "gle-task", "data-fault": t.fault || void 0, "aria-label": `Cable ${t.tag}` },
      h(
        "header",
        null,
        h("strong", { className: "gle-task-id" }, t.tag),
        h(Pill, { tone: t.fault ? "bad" : TONE[t.state] }, t.fault ? `${t.state} \xB7 FAULT` : t.state),
        t.changed ? h(Pill, { tone: "warn", title: "Different from the published crew revision" }, "CHANGED") : null,
        h("span", { className: "glp-sp" }),
        h("span", { className: "glp-dim" }, t.signalName || "")
      ),
      h(
        "div",
        { className: "gle-task-ends" },
        h("div", null, h("small", null, "FROM"), h("b", null, t.from.loc), h("span", null, t.from.conn || "")),
        h("div", null, h("small", null, "TO"), h("b", null, t.to.loc), h("span", null, t.to.conn || ""))
      ),
      h(
        "div",
        { className: "gle-task-meta" },
        h("span", null, `${t.type} \xB7 ${t.ft != null ? `${t.ft} ft (${eng_exports.model.ftToM(t.ft)} m)` : "length not set"}`),
        h("span", null, `Route: ${t.route}`),
        h("span", null, `Case: ${t.caseText}`),
        h("span", null, `Crew: ${t.crew || "not assigned"}`),
        h("span", null, `Verification: ${t.verification}`),
        t.notes ? h("span", null, `Notes: ${t.notes}`) : null,
        t.last ? h("span", { className: "glp-faint" }, `Last: ${t.last.to} by ${t.last.by || "?"} ${new Date(t.last.at).toLocaleString()}`) : null
      ),
      h(
        "div",
        { className: "gle-task-actions" },
        t.next && t.next !== "VERIFIED" ? h(Btn, { primary: true, onClick: () => run(`${t.tag}: ${t.next}`, (x2) => eng_exports.crew.advance(x2, t.id, { by: me }), `${t.tag} ${t.next.toLowerCase()}`) }, `Mark ${t.next}`) : null,
        ["PATCHED", "TESTED"].includes(t.state) ? F2(
          h(Btn, { primary: true, onClick: () => run(`${t.tag}: test passed`, (x2) => eng_exports.crew.testResult(x2, t.id, true, { by: me, note }), `${t.tag} verified`) }, "Test pass"),
          h(Btn, { danger: true, onClick: () => run(`${t.tag}: test failed`, (x2) => eng_exports.crew.testResult(x2, t.id, false, { by: me, note: note || "failed test" }), `${t.tag} marked faulty and reported`) }, "Test fail")
        ) : null,
        !t.crew && me ? h(Btn, { onClick: () => run(`Assign ${t.tag} to ${me}`, (x2) => eng_exports.crew.assign(x2, [t.id], me, { by: me })) }, "Take this") : null,
        h(Link, { to: q("trace", { c: t.id }), className: "glp-btn" }, "Trace"),
        h(Btn, { onClick: () => setRep(rep ? null : { type: eng_exports.wiring.ISSUE_TYPES[0], note: "" }) }, "Report issue"),
        !open ? h(Link, { to: q("crew", { c: t.id }), className: "glp-btn" }, "Open") : null
      ),
      open || rep ? h("label", { className: "gle-task-note" }, "Note for this step", h("input", { value: note, onChange: (e) => setNote(e.target.value), placeholder: "optional" })) : null,
      rep && h(
        "div",
        { className: "gle-task-report" },
        h(Select, { value: rep.type, onChange: (v) => setRep({ ...rep, type: v }), "aria-label": "What is wrong", options: eng_exports.wiring.ISSUE_TYPES.map((x2) => [x2, x2]) }),
        h("input", { value: rep.note, placeholder: "What you found", onChange: (e) => setRep({ ...rep, note: e.target.value }), "aria-label": "Issue note" }),
        h(Btn, { primary: true, onClick: () => {
          const r = run(`${t.tag}: ${rep.type}`, (x2) => eng_exports.crew.report(x2, t.id, rep.type, { by: me, note: rep.note }), "Reported to engineering");
          if (r && !r.error) setRep(null);
        } }, "Report to engineering")
      )
    );
  }

  // src/production/ui/views.js
  var SUPN = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));
  var fname = (f, s) => `${(f.show?.name || "show").replace(/[^\w-]+/g, "_")}_${s}`;
  var fixHref = (r) => r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null;
  var VIEWS = [
    ["overview", "Overview"],
    ["scope", "Production scope"],
    ["info", "Show information"],
    ...DEPARTMENTS.filter((d) => !d.container).map((d) => [d.id, d.parent ? `PPU \xB7 ${d.name}` : d.name]),
    ["shared", "Shared resources"],
    ["equipment", "Equipment"],
    ["connections", "Signal & connections"],
    ["power", "Power summary"],
    ["rentalworks", "RentalWorks"],
    ["readiness", "Readiness & release"],
    ["templates", "Templates"],
    ["pm", "PM workspace"],
    ["add", "+ Add to show"],
    ["rack", "Rack builder"],
    ["patch", "Patch panels"],
    ["cabling", "Show cabling"],
    ["flow", "Signal flow"],
    ["looms", "Routing, looms & cases"],
    ["exports", "Exports & labels"],
    ["crew", "Crew patch"],
    ["scan", "Find a label"],
    ["trace", "Signal trace"],
    ["validation", "Validation"],
    ["revisions", "Revisions"]
  ].map(([slug, name]) => ({ id: `glp-${slug}`, slug, name, board: "", summary: "" }));
  function View({ slug }) {
    if (getDept(slug)) return h(DeptWorkspace, { dept: slug });
    const P2 = { overview: Overview2, scope: ScopeView, info: InfoView, shared: SharedView, equipment: EquipmentView, connections: ConnectionsView, power: PowerView, rentalworks: RentalWorksView, readiness: ReadinessView, templates: TemplatesView, pm: PMView, rack: RackView, patch: PatchView, cabling: CablingView, trace: TraceView, validation: ValidationView, revisions: RevisionsView, add: AddView, flow: FlowView, looms: LoomsView, exports: ExportsView, scan: ScanView, crew: CrewView }[slug] ?? Overview2;
    return h("div", { className: "glp glp-page" }, h(ModalHost), h(P2));
  }
  function Dashboard() {
    const f = useFile();
    const R3 = useReadiness(f);
    if (!f.production) return null;
    const active = activeDepts(f);
    const sum = summary(f);
    const deps = dependencyList(f);
    const outDeps = deps.filter((d) => d.status === "outstanding");
    const rel = f.binder?.published;
    return h(
      "section",
      { className: "glp glp-dash", "aria-label": "Production" },
      h(ModalHost),
      h(
        "div",
        { className: "glp-head" },
        h("h2", null, "Production"),
        !R3.empty && h(Pill, { tone: R3.pct === 100 ? "ok" : "warn", title: `${R3.done} of ${R3.total} requirements` }, `${R3.pct}% ready`),
        h("span", { className: "glp-sp" }),
        h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add department"),
        h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply show template"),
        h(LinkBtn, { to: prodHref("scope") }, "Production scope")
      ),
      !active.length ? h(
        Empty,
        { title: "Start building your production." },
        h("p", { className: "glp-dim" }, "This show has no departments yet. Add only what the show needs: a single LED wall is as valid as a full touring production."),
        h(
          "div",
          { className: "glp-row", style: { justifyContent: "center" } },
          h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add Department"),
          h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply Show Template"),
          h(Btn, { onClick: () => {
            const r = commit("Add standalone equipment", (x2) => addDepartment(x2, "additional"));
            r.ok && (location.hash = deptHref("additional"));
          } }, "Add Standalone Equipment")
        )
      ) : F2(
        h(
          "div",
          { className: "glp-strip" },
          h("span", null, h("b", null, active.length), " departments"),
          h("span", null, h("b", null, Object.values(f.production.systems).filter((s) => !s.archived && isActive(f, s.dept)).length), " systems"),
          h("span", null, h("b", null, sum.total), " items \xB7 ", h("b", null, sum.pull), " company pull"),
          h("span", null, h("b", null, `${sum.confirmed}/${sum.confirmed + sum.unconfirmed}`), " confirmed"),
          outDeps.length > 0 && h("span", { className: "glp-bad" }, `${outDeps.length} missing dependenc${outDeps.length > 1 ? "ies" : "y"}`),
          sum.unassigned > 0 && h(Link, { to: prodHref("equipment"), className: "glp-warn" }, `${sum.unassigned} unassigned item${sum.unassigned > 1 ? "s" : ""} to review`),
          sum.shared > 0 && h("span", null, h("b", null, sum.shared), " shared"),
          h("span", null, "Release: ", h("b", null, rel ? `binder ${rel.version} published` : "not released"))
        ),
        h("div", { className: "glp-grid" }, active.map((id) => h(DeptCard, { key: id, id, R: R3 })))
      )
    );
  }
  function DeptCard({ id, R: R3 }) {
    const f = useFile();
    const d = getDept(id);
    const st = deptStats(f, id);
    const r = R3.depts?.[id];
    const rev = needsReview(f, id);
    const open = rev ? (R3.review ?? []).filter((x2) => x2.dept === id) : (r?.reqs ?? []).filter((x2) => !x2.done);
    const addSys = () => {
      location.hash = deptHref(id);
    };
    return h(
      "div",
      { className: "glp-card", style: { "--glp-c": d.color } },
      h("div", { className: "glp-row" }, h("b", null, d.parent ? `PPU \xB7 ${d.name}` : d.name), h("span", { className: "glp-sp" }), rev ? h(Pill, { tone: "warn", title: "Created from the existing show. Its new checks count once reviewed." }, "review") : h(Pill, { tone: r?.pct === 100 ? "ok" : "warn" }, `${r?.pct ?? 0}%`)),
      h(Meter, { pct: rev ? 0 : r?.pct ?? 0 }),
      h("div", { className: "glp-stats" }, h(Stat, { n: st.systems, label: d.systemNoun + "s" }), h(Stat, { n: st.equipment, label: "items" }), h(Stat, { n: open.length, label: rev ? "to review" : "outstanding" })),
      open[0] && h("div", { className: "glp-faint" }, "Next: ", fixHref(open[0]) ? h(Link, { to: fixHref(open[0]), className: "glp-link" }, open[0].label) : open[0].label),
      h("div", { className: "glp-row" }, h(LinkBtn, { to: deptHref(id), small: true, primary: true }, "Open department"), h(Btn, { small: true, onClick: addSys }, `+ Add ${d.systemNoun}`))
    );
  }
  function ShowTemplateModal() {
    const f = useFile();
    const list = byLevel("show").filter((t2) => t2.id !== "show-blank");
    const [id, setId] = useState(list[0]?.id);
    const t = getTemplate(id);
    const pv = t ? preview(t) : null;
    const apply = () => {
      const r = commit(`Apply show template ${t.name}`, (x2) => {
        const res = applyTemplate(x2, t, { makeScreen: (ff, n) => makeWall(ff, n) });
        try {
          A().recalc(x2);
        } catch {
        }
        return res;
      }, ["home", "led"]);
      if (r.ok) {
        closeModal();
        toast(`${t.name} applied: ${r.result.departments.length} departments added, ${r.result.systems.length} systems, ${r.result.equipment.length} items (new records).`);
      }
    };
    return h(
      Modal,
      { title: "Apply show template", footer: F2(h(Btn, { primary: true, onClick: apply, disabled: !t }, "Apply to this show"), h(Btn, { onClick: closeModal }, "Cancel")) },
      h(Select, { value: id, onChange: setId, options: list.map((x2) => [x2.id, x2.name + (x2.user ? " (saved)" : "")]) }),
      pv && F2(
        h("p", { className: "glp-dim" }, t.description),
        h("p", { className: "glp-faint" }, `Adds departments: ${pv.departments.map((d) => getDept(d).name + (isActive(f, d) ? " (already in scope)" : "")).join(", ")}. Existing systems and equipment are kept; the template adds ${pv.systems.length} systems and ${pv.lines.length} requirement lines.`),
        h("ul", { className: "glp-faint" }, pv.systems.map((s, i) => h("li", { key: i }, `${getDept(s.dept).name}: ${s.name}`)))
      )
    );
  }
  function Overview2() {
    const f = useFile();
    const R3 = useReadiness(f);
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, f.show?.name || "Untitled show")), h("span", { className: "glp-dim" }, [f.show?.client, f.show?.venueName, f.show?.city, f.show?.showDate].filter(Boolean).join(" \xB7 "))),
      h(Dashboard),
      f.production?.migration && h(
        "div",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Converted from an earlier GENLOCK show"),
        h("p", { className: "glp-dim" }, `On ${new Date(f.production.migration.at).toLocaleString()} this show was given a production scope from its existing data: ${f.production.migration.report.departments.map((d) => getDept(d)?.name).join(", ") || "no departments"}; ${f.production.migration.report.equipment} equipment records (one per device), ${f.production.migration.report.unassigned} to review. Nothing in the original show was changed.`)
      ),
      R3.review.length > 0 && h("div", { className: "glp-panel" }, R3.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))
    );
  }
  function ScopeView() {
    const f = useFile();
    const active = activeDepts(f);
    const archived = archivedDepts(f);
    if (location.hash.includes("add=1")) setTimeout(() => {
      history.replaceState(null, "", location.hash.replace(/[?&]add=1/, ""));
      openAddDepartment();
    }, 0);
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, "Production scope")), h("span", { className: "glp-sp" }), h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add department")),
      h("p", { className: "glp-dim" }, "Departments in scope get a workspace, navigation, dashboard card, readiness checks and report sections. Departments out of scope contribute nothing. Removing a populated department archives it so it can be restored."),
      h("div", { className: "glp-grid" }, topLevel().flatMap((d) => d.container ? childrenOf(d.id) : [d]).map((d) => {
        const on = active.includes(d.id);
        const arc = archived.includes(d.id);
        const st = deptStats(f, d.id);
        return h(
          "div",
          { key: d.id, className: "glp-card", "data-off": !on || void 0, style: { "--glp-c": d.color } },
          h("div", { className: "glp-row" }, h("b", null, d.parent ? `PPU \xB7 ${d.name}` : d.name), h("span", { className: "glp-sp" }), h(Pill, { tone: on ? "ok" : arc ? "warn" : void 0 }, on ? "In scope" : arc ? "Archived" : "Not in scope")),
          on && h("div", { className: "glp-faint" }, `${st.systems} systems \xB7 ${st.equipment} items`),
          h(
            "div",
            { className: "glp-row" },
            on ? F2(h(LinkBtn, { to: deptHref(d.id), small: true, primary: true }, "Open"), h(Btn, { small: true, danger: true, onClick: () => openRemoval(d.id) }, "Remove\u2026")) : arc ? h(Btn, { small: true, primary: true, onClick: () => commit(`Restore ${d.name}`, (x2) => restoreDepartment(x2, d.id)) }, "Restore archived department") : h(Btn, { small: true, onClick: () => commit(`Add ${d.name}`, (x2) => addDepartment(x2, d.id)) }, `+ Add ${d.name}`)
          )
        );
      }))
    );
  }
  var INFO = [
    ["name", "Show name"],
    ["client", "Client"],
    ["venueName", "Venue"],
    ["city", "City"],
    ["location", "Location"],
    ["showDate", "Show date", "date"],
    ["showDates", "Show dates"],
    ["loadInDate", "Load-in date", "date"],
    ["loadOutDate", "Load-out date", "date"],
    ["projectLead", "Project lead"],
    ["jobNumber", "Job number"]
  ];
  function InfoView() {
    const f = useFile();
    const s = f.show ?? {};
    const set2 = (k, v) => commit(`Set ${k}`, (x2) => {
      x2.show[k] = v;
    }, ["home", "binder"]);
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, "Show information"))),
      h("div", { className: "glp-panel" }, h(
        "div",
        { className: "glp-form" },
        INFO.map(([k, l, type]) => h(Field, { key: k, label: l }, h(Input, { type: type ?? "text", value: s[k] ?? "", onCommit: (v) => set2(k, v) }))),
        h(Field, { label: "Notes", wide: true }, h("textarea", { defaultValue: s.notes ?? "", onBlur: (e) => e.target.value !== (s.notes ?? "") && set2("notes", e.target.value) }))
      )),
      h("p", { className: "glp-faint" }, "Load-in, doors and show times stay on Home as before.")
    );
  }
  function EquipmentView() {
    const f = useFile();
    const [tab, setTab] = useState("all");
    const rows = consolidated(f);
    const sum = summary(f);
    const live = Object.values(f.production.equipment).filter((e) => counts(f, e));
    const unassigned = live.filter((e) => e.ownerDept === "unassigned");
    const owners = [["shared", "Shared resources"], ...activeDepts(f).map((d) => [d, getDept(d).name])];
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Equipment summary")),
        h("span", { className: "glp-sp" }),
        h(Btn, { onClick: () => download(fname(f, "equipment.csv"), equipmentCsv(f)) }, "Export all (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "consolidated.csv"), consolidatedCsv(f)) }, "Consolidated (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "company_pull.csv"), pullCsv(f)) }, "Company pull (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "scope_report.txt"), reportText(f, {}), "text/plain") }, "Scope report")
      ),
      h(
        "div",
        { className: "glp-strip" },
        h("span", null, h("b", null, sum.total), " required"),
        h("span", null, h("b", null, sum.pull), " company pull"),
        h("span", null, h("b", null, sum.external), " external / subrental / TBD"),
        h("span", null, h("b", null, sum.lines), " lines"),
        h("span", null, h("b", null, sum.shared), " shared records (counted once)"),
        sum.overridden > 0 && h("span", null, h("b", null, sum.overridden), " overridden calculations")
      ),
      h("div", { className: "glp-tabs" }, [["all", "Consolidated"], ["pull", "Company pull"], ["dept", "By department"], ["review", `Unassigned \xB7 ${unassigned.length}`]].map(([k, l]) => h("button", { key: k, type: "button", className: "glp-tab", "aria-selected": tab === k, onClick: () => setTab(k) }, l))),
      tab === "review" ? h(
        "div",
        { className: "glp-panel" },
        h("p", { className: "glp-dim" }, "Records whose owner could not be worked out safely (usually from an older show or a device added in the design tools). Nothing is discarded: give each an owner, or move it to Shared resources."),
        unassigned.length ? h("table", { className: "glp-table" }, h("tbody", null, unassigned.map((e) => h(
          "tr",
          { key: e.id },
          h("td", null, e.name, h("div", { className: "glp-faint" }, [e.category, e.model].filter(Boolean).join(" \xB7 "))),
          h("td", null, h(Select, { value: "", onChange: (v) => v && commit(`Assign ${e.name}`, (x2) => updateEquipment(x2, e.id, { ownerDept: v, ownerSystem: null, shared: v === "shared" })), options: [["", "Assign to\u2026"], ...owners] }))
        )))) : h("p", { className: "glp-faint" }, "Nothing to review.")
      ) : tab === "dept" ? h("div", null, [...activeDepts(f), "shared"].map((d) => {
        const items = d === "shared" ? live.filter((e) => e.ownerDept === "shared") : equipmentForDept(f, d);
        return h("div", { key: d, className: "glp-panel", style: { marginBottom: 10 } }, h("h3", null, d === "shared" ? "Shared resources" : getDept(d).name, ` \xB7 ${items.length}`), h(GearTable, { rows: items, dept: d === "shared" ? null : d, showOwner: true }));
      })) : h(
        "div",
        { className: "glp-panel" },
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Item", "Category", "Total", "Company pull", "External", "Departments", "iCodes"].map((x2) => h("th", { key: x2, className: ["Total", "Company pull", "External"].includes(x2) ? "glp-num" : void 0 }, x2)))),
          h("tbody", null, (tab === "pull" ? rows.filter((r) => r.pull > 0) : rows).map((r) => h(
            "tr",
            { key: r.key },
            h("td", null, r.name, h("div", { className: "glp-faint" }, [r.manufacturer, r.model].filter(Boolean).join(" "))),
            h("td", { className: "glp-faint" }, r.category),
            h("td", { className: "glp-num" }, r.total),
            h("td", { className: "glp-num" }, r.pull),
            h("td", { className: "glp-num" }, r.total - r.pull),
            h("td", { className: "glp-faint" }, r.depts.map((d) => d === "shared" ? "Shared" : d === "unassigned" ? "Unassigned" : getDept(d)?.name).join(", ")),
            h("td", { className: "glp-faint" }, r.icodes.join(" "))
          )))
        ),
        !rows.length && h("p", { className: "glp-faint" }, "No equipment yet.")
      )
    );
  }
  function SharedView() {
    const f = useFile();
    const items = Object.values(f.production.equipment).filter((e) => counts(f, e) && (e.ownerDept === "shared" || (e.associated ?? []).length));
    const racks = Object.values(f.racks ?? {});
    const [v, setV] = useState("");
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Shared resources"))),
      h("p", { className: "glp-dim" }, "Gear used by more than one department, or by the show as a whole (power, network). One record each, counted once, shown in every workspace that uses it."),
      h(
        "div",
        { className: "glp-panel" },
        h(GearTable, { rows: items, showOwner: true }),
        h("div", { className: "glp-row" }, h("input", { placeholder: "Add a shared item\u2026", value: v, onChange: (e) => setV(e.target.value), onKeyDown: (e) => e.key === "Enter" && v.trim() && (commit(`Add ${v}`, (x2) => addEquipment(x2, { name: v, ownerDept: "shared", shared: true })), setV("")) }), h(Btn, { disabled: !v.trim(), onClick: () => {
          commit(`Add ${v}`, (x2) => addEquipment(x2, { name: v, ownerDept: "shared", shared: true }));
          setV("");
        } }, "+ Add"))
      ),
      h("div", { className: "glp-panel" }, h("h3", null, "Racks"), racks.length ? h("table", { className: "glp-table" }, h("tbody", null, racks.map((r) => {
        const a = f.production.rackAssignments?.[r.id];
        return h("tr", { key: r.id }, h("td", null, r.name), h("td", { className: "glp-faint" }, `${r.ru ?? ""} RU`), h("td", null, h(Select, { value: a?.dept ?? "shared", onChange: (d) => commit(`Assign ${r.name}`, (x2) => assignRack(x2, r.id, d)), options: [["shared", "Shared / show"], ...activeDepts(f).map((d) => [d, getDept(d).name])] })));
      }))) : h("p", { className: "glp-faint" }, "No racks in this show."), h(Link, { to: href("racks", "builder"), className: "glp-link" }, "Open rack builder \u2192"))
    );
  }
  function ConnectionsView() {
    const f = useFile();
    const list = Object.values(f.production.connections);
    const legacy = Object.values(f.cables ?? {});
    const by = {};
    for (const c of legacy) {
      const d = legacyCableDept(f, c);
      by[d] = (by[d] ?? 0) + 1;
    }
    const ep = (x2) => x2.external ? `External \xB7 ${x2.external}` : `${getDept(x2.dept)?.name ?? x2.dept} \xB7 ${f.production.systems[x2.systemId]?.name ?? ""} ${x2.label ?? ""}`;
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Signal flow & connections")), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("signal", "cables") }, "Cable schedule"), h(LinkBtn, { to: href("signal", "plan") }, "Signal plan"), h(LinkBtn, { to: href("racks", "patch-panels") }, "Patch panels")),
      h(
        "div",
        { className: "glp-panel" },
        h("h3", null, `System connections \xB7 ${list.length}`),
        h("p", { className: "glp-faint" }, "One record per connection; a cross-department connection appears in both workspaces."),
        list.length ? h("table", { className: "glp-table" }, h("tbody", null, list.map((c) => h("tr", { key: c.id }, h("td", null, ep(c.from)), h("td", null, "\u2192"), h("td", null, ep(c.to)), h("td", { className: "glp-faint" }, [c.type, c.length ? `${c.length} ft` : ""].filter(Boolean).join(" \xB7 ")), h("td", null, isCrossDept(c) && h(Badge, { k: "shared" }, "cross-department")))))) : h("p", { className: "glp-faint" }, "Add connections from a system in its department workspace.")
      ),
      h(
        "div",
        { className: "glp-panel" },
        h("h3", null, `Cable schedule \xB7 ${legacy.length} cables`),
        h("p", { className: "glp-faint" }, "Physical cable runs stay in GENLOCK\u2019s cable schedule (one record each). By department:"),
        h("div", { className: "glp-row" }, Object.entries(by).map(([d, n]) => h(Pill, { key: d }, `${d === "shared" ? "Shared" : d === "unassigned" ? "Unattributed" : getDept(d)?.name ?? d} \xB7 ${n}`)))
      )
    );
  }
  function PowerView() {
    const f = useFile();
    let led = null;
    try {
      led = A().derive(f)?.derived?.led ?? null;
    } catch {
    }
    const rows = [];
    for (const d of [...activeDepts(f), "shared"]) {
      const items = d === "shared" ? Object.values(f.production.equipment).filter((e) => counts(f, e) && e.ownerDept === "shared") : equipmentForDept(f, d).filter((e) => e.ownerDept === d);
      let w = 0, unknown = 0;
      for (const e of items) {
        const pw = f.gearProfiles?.[e.profileId]?.w;
        if (typeof pw === "number" && e.calcKey !== "tiles" && e.calcKey !== "spares") w += pw * qtyOf(e);
        else if (e.role === "primary" && e.calcKey !== "tiles" && e.calcKey !== "spares") unknown++;
      }
      if (d === "screens" && led) w += led.reduce((a, x2) => a + (x2.kW ?? 0) * 1e3, 0);
      rows.push({ d, w, unknown });
    }
    const total = rows.reduce((a, r) => a + r.w, 0);
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Power summary")), h("span", { className: "glp-sp" }), isActive(f, "screens") && h(LinkBtn, { to: href("led", "power-plan") }, "LED power plan"), h(LinkBtn, { to: href("racks", "distro") }, "Distro")),
      h("div", { className: "glp-note" }, "Estimate only: gear-profile maximum watts \xD7 quantity, plus the LED power plan\u2019s maximum for screens. It is not a distribution plan; circuits and distro patching stay in the LED power plan and Distro tools."),
      h("div", { className: "glp-panel" }, h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Department", "Max W (est.)", "kW", "Primary items without a wattage"].map((x2) => h("th", { key: x2 }, x2)))),
        h(
          "tbody",
          null,
          rows.map((r) => h("tr", { key: r.d }, h("td", null, r.d === "shared" ? "Shared resources" : getDept(r.d).name), h("td", { className: "glp-num" }, Math.round(r.w)), h("td", { className: "glp-num" }, (r.w / 1e3).toFixed(1)), h("td", { className: r.unknown ? "glp-warn" : "glp-faint" }, r.unknown))),
          h("tr", null, h("td", null, h("b", null, "Total")), h("td", { className: "glp-num" }, h("b", null, Math.round(total))), h("td", { className: "glp-num" }, h("b", null, (total / 1e3).toFixed(1))), h("td", null))
        )
      ))
    );
  }
  function RentalWorksView() {
    const f = useFile();
    const quotes = Object.values(f.quoteImports ?? {});
    const linked2 = Object.values(f.production.equipment).filter((e) => counts(f, e) && (e.rwRef?.icode || e.rwRef?.quote));
    const fromQuote = Object.values(f.production.equipment).filter((e) => counts(f, e) && e.origin === "quote").length;
    const QL = f.production.quoteLink;
    const runLink = () => {
      const r = commit("Link quote lines to the production scope", (x2) => linkQuotes(x2));
      r.ok && toast(`${r.result.linked} existing item${r.result.linked === 1 ? "" : "s"} linked \xB7 ${r.result.added} line${r.result.added === 1 ? "" : "s"} added${r.result.unmatched ? ` \xB7 ${r.result.unmatched} not matched` : ""}`);
    };
    const runUnlink = () => {
      const r = commit("Remove quote-linked lines from the production scope", (x2) => unlinkQuotes(x2));
      r.ok && toast(`${r.result.removed} line${r.result.removed === 1 ? "" : "s"} removed${r.result.kept ? ` \xB7 ${r.result.kept} confirmed or cased line${r.result.kept === 1 ? "" : "s"} kept` : ""}`);
    };
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "RentalWorks")), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("planning", "packages") }, "Equipment planning (quotes)")),
      h("p", { className: "glp-dim" }, "Imported RentalWorks quotes and order lines stay exactly as imported. Confirmations, serials, shortages and returns keep coming from RentalWorks through the shared show connection (GENLOCK pill \u2192 Pull lines), unchanged by the production scope."),
      quotes.length > 0 && h(
        "div",
        { className: "glp-panel" },
        h("div", { className: "glp-row" }, h("h3", null, "Quote lines in the production scope"), h("span", { className: "glp-sp" }), h(Btn, { small: true, primary: true, onClick: runLink }, fromQuote || QL ? "Re-link quote lines" : "Link quote lines to scope"), (fromQuote > 0 || linked2.some((e) => e.rwRef?.auto)) && h(Btn, { small: true, onClick: runUnlink }, "Remove quote-linked lines")),
        h("p", { className: "glp-dim" }, "Each top-level quote line and its direct parts becomes one equipment record on the system its quote section maps to, carrying the I-Code. Gear already in the show (rack units, processors, distribution) takes the I-Code of its line instead of being added twice. Kit contents below that level stay on the quote. Confirmed records keep their quantity and status."),
        QL ? h("div", { className: "glp-faint" }, `Last linked ${String(QL.at ?? "").replace("T", " ").slice(0, 16)} \xB7 ${QL.linked} existing item${QL.linked === 1 ? "" : "s"} given an I-Code \xB7 ${QL.added} line${QL.added === 1 ? "" : "s"} added${QL.updated ? ` \xB7 ${QL.updated} quantity update${QL.updated === 1 ? "" : "s"}` : ""}${QL.unmatched ? ` \xB7 ${QL.unmatched} with no matching system` : ""} \xB7 ${fromQuote} quote line${fromQuote === 1 ? "" : "s"} in scope now`) : h("div", { className: "glp-faint" }, "Not linked yet.")
      ),
      quotes.length ? quotes.map((q2) => {
        var _a;
        const bySys = {};
        for (const r of q2.rows ?? []) (bySys[_a = r.system || r.section || "\u2014"] ?? (bySys[_a] = [])).push(r);
        return h(
          "div",
          { key: q2.id, className: "glp-panel" },
          h("h3", null, `Quote ${q2.quoteNo} \xB7 ${q2.meta?.title ?? ""}`),
          h("div", { className: "glp-faint" }, `${(q2.rows ?? []).length} lines \xB7 ${q2.status ?? ""}`),
          h(
            "table",
            { className: "glp-table" },
            h("thead", null, h("tr", null, ["System on quote", "Lines", "Production system"].map((x2) => h("th", { key: x2 }, x2)))),
            h("tbody", null, Object.entries(bySys).map(([s, rs]) => {
              const T2 = quoteTarget(f, q2, s);
              const dn = T2 ? getDept(T2.dept)?.name ?? T2.dept : "";
              return h("tr", { key: s }, h("td", null, s), h("td", { className: "glp-num" }, rs.length), h("td", null, T2 && T2.systems.length ? h(Link, { to: deptHref(T2.dept), className: "glp-link" }, `${dn} \xB7 ${T2.systems.map((x2) => x2.name).join(" + ")}`) : T2 ? h("span", { className: "glp-faint" }, `${dn} \xB7 shared (made on link)`) : h("span", { className: "glp-faint" }, "not matched: add the department to the scope")));
            }))
          )
        );
      }) : h("p", { className: "glp-faint" }, "No RentalWorks quote imported for this show."),
      h("div", { className: "glp-panel" }, h("h3", null, `Equipment with RentalWorks references \xB7 ${linked2.length}`), h(GearTable, { rows: linked2, showOwner: true }))
    );
  }
  function ReadinessView() {
    const f = useFile();
    const R3 = useReadiness(f);
    const deps = dependencyList(f);
    return F2(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Readiness & release")), h(Pill, { tone: R3.pct === 100 ? "ok" : "warn" }, `${R3.pct}% \xB7 ${R3.done}/${R3.total}`), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("binder") }, "Show binder & release")),
      R3.empty && h("div", { className: "glp-note" }, "This show has no production scope yet, so it cannot be ready. Add a department or standalone equipment."),
      h("div", { className: "glp-panel" }, h("h3", null, "Show"), R3.global.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) }))),
      R3.steps.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Plan steps that apply to this scope"), R3.steps.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })), h("p", { className: "glp-faint" }, "Steps for departments that are not in scope are left out and do not lower the percentage. Release approval rules are unchanged.")),
      Object.values(R3.depts).map((d) => h("div", { key: d.id, className: "glp-panel", style: { "--glp-c": getDept(d.id).color } }, h("div", { className: "glp-row" }, h("h3", null, d.name), h(Pill, { tone: d.pct === 100 ? "ok" : "warn" }, `${d.pct}%`)), h(Meter, { pct: d.pct }), d.reqs.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))),
      deps.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Dependencies"), deps.map((d) => h(DependencyControl, { key: d.key, dep: d }))),
      R3.review.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Review"), R3.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))
    );
  }
  function TemplatesView() {
    const f = useFile();
    const all = allTemplates();
    const [, force] = useState(0);
    const lv = [["show", "Show templates"], ["department", "Department templates"], ["system", "System templates"], ["equipment", "Equipment & support kits"]];
    return F2(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Library"), h("h2", null, "Production templates")),
        h("span", { className: "glp-sp" }),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(showToTemplate(getFile()));
          toast(`Saved \u201C${t.name}\u201D.`);
          force((n) => n + 1);
        } }, "Save this show\u2019s scope as a template"),
        h(LinkBtn, { to: href("planning", "templates") }, "GENLOCK show & rack templates")
      ),
      h("p", { className: "glp-dim" }, "Built-in templates list generic requirement lines (supply to be determined, unconfirmed). Your saved templates keep exactly what you saved. Applying always creates new records."),
      lv.map(([level, title]) => h(
        "div",
        { key: level, className: "glp-panel" },
        h("h3", null, title),
        h("table", { className: "glp-table" }, h("tbody", null, all.filter((t) => t.level === level).map((t) => {
          const pv = preview(t);
          return h(
            "tr",
            { key: t.id },
            h("td", null, h("b", null, t.name), t.user ? " " : "", t.user && h(Badge, { k: "template" }, "saved"), h("div", { className: "glp-faint" }, t.description)),
            h("td", { className: "glp-faint" }, pv.departments.map((d) => getDept(d)?.name).join(", ")),
            h("td", { className: "glp-faint glp-num" }, `${pv.systems.length} sys \xB7 ${pv.lines.length} lines`),
            h(
              "td",
              { style: { whiteSpace: "nowrap" } },
              level === "show" ? h(Btn, { small: true, onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply\u2026") : h(Btn, { small: true, onClick: () => openModal({ component: TemplateApplyModal, props: { dept: t.dept ?? null, level } }) }, "Apply\u2026"),
              t.user && h(Btn, { small: true, danger: true, onClick: () => {
                deleteUserTemplate(t.id);
                force((n) => n + 1);
              } }, "Delete")
            )
          );
        })))
      ))
    );
  }
  var FOLD = { fold: true };
  function menuGroups(file, ctx2, dflt) {
    if (!file?.production) return dflt;
    const hash = location.hash.replace(/^#/, "");
    const cur = (p) => hash === p || hash.startsWith(p + "/") || hash.startsWith(p + "?");
    const P2 = (slug) => A().Ku("production", slug);
    const it = (key2, label2, to, color) => ({ key: key2, label: label2, href: to, current: cur(to), color });
    const base = (k) => ctx2.items.find((x2) => x2.key === k);
    const showFile = dflt[dflt.length - 1];
    const prodItems = activeDepts(file).map((d) => {
      const D2 = getDept(d);
      return it(`glp-${d}`, D2.parent ? `PPU \xB7 ${D2.name}` : D2.name, P2(d), D2.color);
    });
    return [
      ["", [base("home"), base("planning")].filter(Boolean)],
      ["Show overview", [it("glp-info", "Show information", P2("info")), it("glp-scope", "Production scope", P2("scope"))], FOLD],
      ["Production", [...prodItems, { key: "glp-add", label: "+ Add department", href: P2("scope") + "?add=1", color: "#7FD6CF" }], FOLD],
      ["Engineering", [it("glp-pm", "PM workspace", P2("pm")), it("glp-add", "+ Add to show", P2("add")), it("glp-rack", "Rack builder", P2("rack")), it("glp-cabling", "Show cabling", P2("cabling")), it("glp-flow", "Signal flow", P2("flow")), it("glp-looms", "Routing, looms & cases", P2("looms")), it("glp-exports", "Exports & labels", P2("exports")), it("glp-crew", "Crew patch", P2("crew")), it("glp-trace", "Signal trace", P2("trace")), it("glp-validation", "Validation", P2("validation")), it("glp-revisions", "Revisions", P2("revisions"))], FOLD],
      ["Show operations", [
        it("glp-eq", "Equipment summary", P2("equipment")),
        { ...base("signal") ?? it("signal", "Cables", A().Ku("signal", "cables")), label: "Signal flow & patch" },
        ...Object.keys(file.racks ?? {}).length || ["engineering", "servers", "switching", "screens"].some((d) => isActive(file, d)) ? [{ ...base("racks") ?? it("racks", "Racks", A().Ku("racks")), label: "Racks" }] : [],
        it("glp-power", "Power summary", P2("power")),
        ...base("venue") ? [base("venue")] : [],
        { ...base("truck") ?? it("truck", "Truck pack", A().Ku("truck")), label: "Cases & truck pack" },
        it("glp-rw", "RentalWorks", P2("rentalworks")),
        it("glp-ready", "Readiness & release", P2("readiness")),
        ...base("binder") ? [base("binder")] : []
      ], FOLD],
      showFile
    ];
  }
  function navSplit(file, tool, items, dflt) {
    if (tool !== "production" || !file?.production) return dflt;
    const active = new Set(activeDepts(file));
    const keep = items.filter((x2) => !getDept(x2.key) || active.has(x2.key));
    const by = new Map(keep.map((x2) => [x2.key, x2]));
    const pick2 = (ks) => ks.map((k) => by.get(k)).filter(Boolean);
    const depts = DEPARTMENTS.filter((d) => active.has(d.id)).map((d) => d.id);
    const rowDepts = depts.length <= 2 ? depts : depts.slice(0, 2);
    return {
      row: pick2(["overview", ...rowDepts, "equipment"]),
      more: [
        ["Departments", pick2(depts.slice(rowDepts.length))],
        ["Engineering", pick2(["pm", "add", "rack", "patch", "cabling", "flow", "looms", "exports", "crew", "trace", "validation", "revisions"])],
        ["Show operations", pick2(["shared", "connections", "power", "rentalworks", "readiness"])],
        ["Show overview & library", pick2(["scope", "info", "templates"])]
      ].filter((g) => g[1].length)
    };
  }

  // src/production/ui/menufold.js
  var KEY2 = "genlock.menu.folded";
  function readFolded() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY2) ?? "{}");
      return v && typeof v === "object" ? v : {};
    } catch {
      return {};
    }
  }
  function writeFolded(v) {
    try {
      localStorage.setItem(KEY2, JSON.stringify(v));
    } catch {
    }
  }
  function FoldGroup({ g, L, menuId, close }) {
    const [folded, setFolded] = useState(() => !!readFolded()[g]);
    const listId = `${menuId}-fold-${String(g).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const toggle = () => {
      const next = !folded;
      setFolded(next);
      writeFolded({ ...readFolded(), [g]: next });
    };
    const Link2 = A().Link;
    const shown = folded ? L.filter((x2) => x2.current) : L;
    return h(
      "div",
      { className: "ocnm-grp glp-fold", role: "group", "aria-label": g, "data-folded": folded ? "" : void 0 },
      h(
        "button",
        { type: "button", className: "ocnm-h glp-fold-h", "aria-expanded": !folded, "aria-controls": listId, onClick: toggle, title: folded ? `Show ${g}` : `Hide ${g}` },
        h("span", { className: "glp-fold-car", "aria-hidden": "true" }, "\u25BE"),
        h("span", null, g),
        folded && h("span", { className: "glp-fold-n" }, String(L.length))
      ),
      h(
        "div",
        { id: listId, className: "glp-fold-list" },
        shown.map(
          (x2) => h(
            Link2,
            {
              key: x2.key,
              to: x2.href,
              replace: x2.replace,
              className: "ocnm-a",
              style: x2.color ? { "--tool": x2.color } : void 0,
              "data-col": x2.color ? "" : void 0,
              "aria-current": x2.current ? "page" : void 0,
              onClick: (e) => {
                if (x2.act) {
                  e.preventDefault();
                  x2.act();
                }
                close?.();
              }
            },
            x2.label
          )
        )
      )
    );
  }

  // src/production/trello/index.js
  var BOARD_URL = "https://trello.com/b/c6OBa1V9/genlock-show-build";
  var BOARD_NAME = "GENLOCK Show Build";
  var WORKFLOW2 = [
    { key: "intake", name: "Show intake", hint: "show information, dates, venue, production scope" },
    { key: "systems", name: "Systems & equipment", hint: "departments, systems, equipment lists, RentalWorks, shared resources, power" },
    { key: "screens", name: "LED screens", hint: "walls, tiles, processors, XD, pixel maps, screen review" },
    { key: "ppu", name: "Cameras, PPU & racks", hint: "camera chains, switching, engineering, servers, racks" },
    { key: "signal", name: "Signal & reference", hint: "signal flow, connections, sync and reference, trace" },
    { key: "cables", name: "Cables & looms", hint: "cable schedule, worklist, lengths, looms, labels" },
    { key: "venue", name: "Venue deployment", hint: "placement, routes, deployment checks" },
    { key: "truck", name: "Truck pack", hint: "cases, case contents, truck pack" },
    { key: "release", name: "Crew release", hint: "show binder, revisions, crew patch, release" }
  ];
  var workflow = (key2) => WORKFLOW2.find((w) => w.key === key2) ?? null;
  function cleanCardUrl(s) {
    const m = String(s ?? "").trim().match(/^https:\/\/trello\.com\/c\/([A-Za-z0-9]{6,12})(\/[A-Za-z0-9\-_%.]*)?\/?(?:[?#].*)?$/);
    return m ? `https://trello.com/c/${m[1]}${m[2] ?? ""}` : null;
  }
  function cardTarget(key2, links = {}) {
    const w = workflow(key2);
    const url = w && cleanCardUrl(links[key2]);
    if (url) return { url, exact: true, card: w.name };
    return { url: BOARD_URL, exact: false, card: w?.name ?? null };
  }
  var SIGNAL_WORDS = /\b(reference|genlock|sync|tri-?level|black ?burst|signal flow|format|frame rate|timecode|routing|router|trace|sdi|hdmi|st ?2110|dante)\b/i;
  var CABLE_WORDS = /\b(cable|loom|length|stock|homerun|fibre|fiber|etherCON|socapex|label|worklist|run[s]?)\b/i;
  var PPU_WORDS = /\b(camera|ccu|ppu|switcher|engineering|server|rack|ru\b)/i;
  var EQUIP_WORDS = /\b(equipment|gear|quote|supply|inventory|rentalworks|package|distro|power)\b/i;
  function disciplineForRoute(path2) {
    const p = String(path2 ?? "").replace(/^#/, "").split("?")[0];
    const [, tool = "", view = ""] = p.split("/");
    if (!tool) return null;
    if (tool === "led") return "screens";
    if (tool === "racks" || tool === "ppu" || tool === "servers") return "ppu";
    if (tool === "signal" || tool === "cables") return /^(flow|plan|reference|sync|summary|overview|trace)$/.test(view) ? "signal" : "cables";
    if (tool === "venue") return "venue";
    if (tool === "truck") return "truck";
    if (tool === "binder") return "release";
    if (tool === "planning") return "systems";
    if (tool === "production") {
      return {
        screens: "screens",
        rigging: "screens",
        cameras: "ppu",
        switching: "ppu",
        engineering: "ppu",
        servers: "ppu",
        rack: "ppu",
        patch: "ppu",
        cabling: "cables",
        looms: "cables",
        exports: "cables",
        scan: "cables",
        flow: "signal",
        trace: "signal",
        connections: "signal",
        info: "intake",
        scope: "intake",
        templates: "intake",
        equipment: "systems",
        shared: "systems",
        rentalworks: "systems",
        power: "systems",
        add: "systems",
        pm: "systems",
        readiness: "release",
        crew: "release",
        revisions: "release"
      }[view] ?? null;
    }
    return null;
  }
  function disciplineForIssue(it) {
    if (!it) return null;
    const text = `${it.text ?? ""} ${it.where ?? ""}`;
    const sec = it.section;
    if (sec === "screens") return "screens";
    if (sec === "venue") return "venue";
    if (sec === "truck") return "truck";
    if (sec === "binder") return "release";
    if (sec === "racks") return SIGNAL_WORDS.test(text) ? "signal" : "ppu";
    if (sec === "cables") return SIGNAL_WORDS.test(text) && !CABLE_WORDS.test(text) ? "signal" : "cables";
    if (sec === "planning") return EQUIP_WORDS.test(text) ? "systems" : PPU_WORDS.test(text) ? "ppu" : "intake";
    return disciplineForRoute(it.href) ?? null;
  }
  function showContext(f) {
    const rev = (f?.engineering?.revisions ?? []).at(-1) ?? null;
    const binder = f?.binder?.version ? `binder ${f.binder.version}` : null;
    return {
      id: f?.show?.id ?? "",
      name: f?.show?.name ?? "Untitled show",
      revision: rev ? `${rev.label} (${rev.kind ?? "engineering"}, issued ${String(rev.issuedAt ?? "").slice(0, 10)})` : binder ? `No engineering revision issued \xB7 ${binder}` : "No revision issued"
    };
  }
  function recordLink(base, path2) {
    const p = String(path2 ?? "/").replace(/^#/, "");
    return `${String(base ?? "").replace(/#.*$/, "")}#${p.startsWith("/") ? p : `/${p}`}`;
  }
  function issueRecord(f, it) {
    const pick2 = (kind, id, name) => ({ kind, id, key: `${kind}:${id}`, name: name ?? id });
    if (it?.wallId && f?.ledWalls?.[it.wallId]) return pick2("screen", it.wallId, f.ledWalls[it.wallId].name);
    if (it?.rackId && f?.racks?.[it.rackId]) return pick2("rack", it.rackId, rackCode(f.racks[it.rackId]) + " " + (f.racks[it.rackId].name ?? ""));
    if (it?.cableId && f?.cables?.[it.cableId]) return pick2("cable", it.cableId, f.cables[it.cableId].cable_tag);
    if (it?.deviceId && f?.devices?.[it.deviceId]) return pick2("device", it.deviceId, f.devices[it.deviceId].label);
    return { kind: "check", id: String(it?.id ?? ""), key: `check:${it?.id ?? ""}`, name: null };
  }
  var SEV = (it) => it?.sev === "block" || it?.severity === "fail" ? it?.kind === "handoff" ? "Blocks crew handoff" : "Blocks planning" : it?.sev === "warn" || it?.severity === "warn" ? "Warning" : it?.sev ?? it?.severity ?? "Open";
  var clip = (s, n) => {
    const t = String(s ?? "").replace(/\s+/g, " ").trim();
    return t.length > n ? `${t.slice(0, n - 1)}\u2026` : t;
  };
  function draftFromIssue(f, it, { base = "", why = "" } = {}) {
    const S = showContext(f);
    const key2 = disciplineForIssue(it);
    const rec = issueRecord(f, it);
    const link = recordLink(base, it?.href || "/");
    const where = it?.where ? String(it.where) : "";
    return {
      kind: "followup",
      discipline: key2,
      recordKey: rec.key,
      title: clip(`${rec.name ? `${rec.name} \xB7 ` : ""}${it?.text ?? "GENLOCK check"}`, 120),
      fields: {
        show: S.name,
        revision: S.revision,
        discipline: workflow(key2)?.name ?? "Not mapped (pick a card on the board)",
        status: SEV(it),
        record: `${rec.kind}${rec.name ? ` ${rec.name}` : ""} \xB7 ${rec.id || "no id"}`,
        link,
        summary: [it?.text, where].filter(Boolean).join("\n"),
        expected: `GENLOCK no longer raises this check${why ? `. ${why}` : "."}`,
        evidence: link
      }
    };
  }
  function draftFromPage(f, { path: path2 = "/", title = "", base = "" } = {}) {
    const S = showContext(f);
    const key2 = disciplineForRoute(path2);
    const link = recordLink(base, path2);
    return {
      kind: "followup",
      discipline: key2,
      recordKey: `page:${String(path2).split("?")[0]}`,
      title: clip(`Follow-up: ${title || String(path2).split("?")[0]}`, 120),
      fields: {
        show: S.name,
        revision: S.revision,
        discipline: workflow(key2)?.name ?? "Not mapped (pick a card on the board)",
        status: "Open",
        record: `page ${String(path2).split("?")[0]}`,
        link,
        summary: "",
        expected: "",
        evidence: link
      }
    };
  }
  var LABELS = { show: "Show", revision: "Revision", discipline: "Discipline", status: "Status", record: "GENLOCK record", link: "GENLOCK link", owner: "Owner", approval: "Approval" };
  function draftText(d) {
    const F3 = d.fields ?? {};
    const head = Object.keys(LABELS).filter((k) => F3[k] != null && F3[k] !== "").map((k) => `**${LABELS[k]}:** ${F3[k]}`);
    const sec = (name, body) => body ? [``, `**${name}**`, String(body)] : [];
    return [
      d.title,
      "",
      d.kind === "recipe" ? "_DRAFT configuration recipe from GENLOCK. A reference only: it is not an active GENLOCK configuration and is never applied to a show automatically._" : "_DRAFT follow-up from GENLOCK. GENLOCK stays the source of truth for the show configuration and technical records._",
      "",
      ...head,
      ...sec("Summary", F3.summary),
      ...sec("Expected result", F3.expected),
      ...d.kind === "recipe" ? sec("Configuration", (d.lines ?? []).map((l) => `- ${l}`).join("\n")) : [],
      ...sec("Source / evidence", F3.evidence)
    ].join("\n");
  }
  var NR = "not recorded in GENLOCK";
  var prof = (f, id) => (id ? f.gearProfiles?.[id] : null) ?? null;
  var specRow = (p, name) => (p?.rows ?? []).find((r) => r[0] === name)?.[1] ?? null;
  var devLabel = (f, id) => f.devices?.[id]?.label ?? null;
  var portName2 = (f, pid) => {
    const p = f.ports?.[pid];
    return p ? `${devLabel(f, p.deviceId) ?? "?"} ${p.label}` : null;
  };
  var uniq = (a) => [...new Set(a.filter(Boolean))];
  function recipeSources(f) {
    const P2 = f.production ?? {};
    const pk = vals(P2.systems).filter((s) => !s.removed && !s.archived && ["cameras", "switching", "engineering", "servers"].includes(s.dept));
    return [
      ...vals(f.ledWalls).map((w) => ({ kind: "screen", id: w.id, label: `Screen \xB7 ${w.name}` })),
      ...vals(f.racks).map((r) => ({ kind: "rack", id: r.id, label: `Rack \xB7 ${rackCode(r)} ${r.name ?? ""}`.trim() })),
      ...pk.map((s) => ({ kind: "package", id: s.id, label: `Package \xB7 ${s.name}` })),
      ...vals(f.looms).map((l) => ({ kind: "loom", id: l.id, label: `Loom \xB7 ${l.code}${l.name ? ` ${l.name}` : ""}` }))
    ];
  }
  function openChecks(issues, match) {
    const mine = (issues ?? []).filter(match);
    const b = mine.filter((i) => i.sev === "block" || i.severity === "fail").length;
    return { b, w: mine.length - b, text: mine.length ? `${b} blocking, ${mine.length - b} warning check${mine.length - b === 1 ? "" : "s"} open in GENLOCK` : "No open GENLOCK checks" };
  }
  function screenLines(f, w) {
    const p = prof(f, w.tileProfileId);
    const L = [];
    L.push(`Cabinet model: ${p ? `${p.name}${p.est ? " (spec marked estimated in GENLOCK)" : ""}` : `${w.tileProfileId ?? "none"} (${NR})`}`);
    const pitch = specRow(p, "Pitch");
    if (pitch) L.push(`Pixel pitch: ${pitch}`);
    L.push(`Grid: ${w.cols} \xD7 ${w.rows} cabinets (${w.cols * w.rows})`);
    const px = String(specRow(p, "Pixels") ?? "").match(/(\d+)\s*[×x]\s*(\d+)/);
    L.push(px ? `Pixel canvas: ${w.cols * Number(px[1])} \xD7 ${w.rows * Number(px[2])} px (${px[1]} \xD7 ${px[2]} per cabinet)` : `Pixel canvas: ${NR} (no cabinet pixel count)`);
    const o = w.output ?? {};
    L.push(o.canvasW ? `Output canvas: ${o.canvasW} \xD7 ${o.canvasH}${o.canvasX != null ? ` at ${o.canvasX},${o.canvasY}` : ""}${o.canvasName ? ` \xB7 ${o.canvasName}` : ""}` : `Output canvas: ${NR}`);
    const D2 = w.data ?? {};
    const strings = D2.strings ?? [];
    const xdIds = uniq(strings.map((s) => f.ports?.[s.xdPortId]?.deviceId));
    const procPorts = Object.entries(D2.fibre ?? {}).map(([xd, pp]) => `${devLabel(f, xd) ?? "XD"} \u2190 ${portName2(f, pp) ?? "processor port not set"}`);
    L.push(strings.length ? `Data: ${strings.length} string${strings.length === 1 ? "" : "s"} across ${xdIds.length || D2.xdCount || "?"} XD${D2.pxPerPort ? ` \xB7 ${Number(D2.pxPerPort).toLocaleString("en-US")} px per port` : ""}${D2.confirmed ? " \xB7 data plan confirmed" : " \xB7 data plan not confirmed"}` : `Data: ${NR}`);
    if (procPorts.length) L.push(`Processor / output allocation: ${procPorts.join("; ")}`);
    else L.push(`Processor / output allocation: ${NR}`);
    const xdPlace = xdIds.map((id) => {
      const d = f.devices[id];
      return `${d.label} (${[d.mount ? `${d.mount} mount` : null, d.zone ?? null, d.rack ? `rack ${rackCode(f.racks?.[d.rack.rackId] ?? {})} U${d.rack.ru}` : null].filter(Boolean).join(", ") || "placement not recorded"})`;
    });
    L.push(xdPlace.length ? `XD placement: ${xdPlace.join("; ")}` : `XD placement: ${NR}`);
    const P2 = w.power ?? {};
    const hr = (P2.breakouts ?? []).map((b) => `${b.homerunTag ?? "?"}${b.distroPortId ? ` \u2192 ${portName2(f, b.distroPortId) ?? "distro port"}` : " (distro port not set)"}`);
    L.push(P2.circuits?.length || hr.length ? `Power: ${P2.circuits?.length ?? "?"} circuits${P2.tilesPerCircuit ? ` \xB7 ${P2.tilesPerCircuit} cabinets per circuit` : ""}${P2.volts ? ` \xB7 ${P2.volts} V` : ""}${P2.breakerAmps ? ` \xB7 ${P2.breakerAmps} A breakers` : ""}${hr.length ? ` \xB7 homeruns ${hr.join(", ")}` : ""}` : `Power: ${NR}`);
    const looms = vals(f.looms).filter((l) => l.scope?.wallId === w.id).map((l) => l.code);
    if (looms.length) L.push(`Looms: ${looms.join(", ")}`);
    if (p && (p.w || p.lb)) L.push(`Per cabinet (library${p.est ? ", estimated" : ""}): ${p.w ? `${p.w} W max` : ""}${p.w && p.lb ? " \xB7 " : ""}${p.lb ? `${p.lb} lb` : ""}`);
    return L;
  }
  function rackLines(f, r) {
    const devs = vals(f.devices).filter((d) => d.rack?.rackId === r.id).sort((a, b) => (b.rack.ru ?? 0) - (a.rack.ru ?? 0));
    const L = [`Rack: ${rackCode(r)} \xB7 ${r.ru} RU${r.caseProfile ? ` \xB7 ${r.caseProfile}` : ""}${r.zone ? ` \xB7 zone ${r.zone}` : ""}`];
    L.push(devs.length ? `Contents (${devs.length}):` : `Contents: no devices placed in GENLOCK`);
    for (const d of devs) {
      const p = prof(f, d.profileId);
      L.push(`  U${d.rack.ru}${d.rack.side && d.rack.side !== "front" ? ` ${d.rack.side}` : ""} \xB7 ${d.label}${p ? ` \xB7 ${p.name}${p.est ? " (estimated spec)" : ""}` : ""}`);
    }
    const ids = new Set(devs.map((d) => d.id));
    const ports = new Set(vals(f.ports).filter((p) => ids.has(p.deviceId)).map((p) => p.id));
    const cab = vals(f.cables).filter((c) => ports.has(c.source_port_id) || ports.has(c.destination_port_id));
    L.push(`Signal references: ${cab.length} cable${cab.length === 1 ? "" : "s"} in GENLOCK touch this rack${cab.length ? ` (${cab.slice(0, 8).map((c) => c.cable_tag).join(", ")}${cab.length > 8 ? ", \u2026" : ""})` : ""}`);
    return L;
  }
  function packageLines(f, s) {
    const items = vals(f.production?.equipment).filter((e) => !e.removed && !e.archived && (e.ownerSystem === s.id || (e.associated ?? []).some((a) => a.systemId === s.id)));
    const L = [`System: ${s.name} \xB7 department ${s.dept} \xB7 type ${s.type ?? NR}`];
    L.push(items.length ? `Equipment (${items.length} lines):` : "Equipment: no lines in GENLOCK");
    for (const e of items) {
      const q2 = e.override?.qty ?? e.qty ?? 0;
      const model = [e.manufacturer, e.model].filter(Boolean).join(" ");
      L.push(`  ${q2} \xD7 ${e.name}${model && model !== e.name ? ` (${model})` : ""} \xB7 role ${e.role ?? NR}${e.status && e.status !== "confirmed" ? ` \xB7 ${e.status}` : ""}${e.override ? " \xB7 quantity overridden" : ""}`);
    }
    const racks = uniq(items.map((e) => e.legacy?.deviceId && f.devices?.[e.legacy.deviceId]?.rack?.rackId).filter(Boolean)).map((id) => rackCode(f.racks[id] ?? {}));
    if (racks.length) L.push(`Rack references: ${racks.join(", ")}`);
    return L;
  }
  function loomLines(f, l) {
    const members = vals(l.members).filter((m) => m.ref?.kind === "cable").map((m) => f.cables?.[m.ref.id]).filter(Boolean);
    const L = [`Loom: ${l.code}${l.name ? ` \xB7 ${l.name}` : ""}${l.dept ? ` \xB7 ${l.dept}` : ""}`];
    L.push(`Legs: ${members.length}`);
    for (const c of members.slice(0, 40)) {
      const ft = c.length_feet != null ? `${c.length_feet} ft${c.length_est || c.length_source === "estimate" ? " (estimate)" : ""}` : "length not set";
      L.push(`  ${c.cable_tag} \xB7 ${c.cable_type_model ?? "type not set"} \xB7 ${ft} \xB7 ${portLocation(f, c.source_port_id)} \u2192 ${portLocation(f, c.destination_port_id)}`);
    }
    if (members.length > 40) L.push(`  \u2026 ${members.length - 40} more legs in GENLOCK`);
    const kase = l.caseId ? (f.truck?.cases ?? []).find((k) => k.id === l.caseId) : null;
    L.push(`Case: ${kase ? kase.code ?? kase.name ?? kase.id : "not cased in GENLOCK"}`);
    return L;
  }
  function recipeDraft(f, src, { base = "", issues = [], owner = "" } = {}) {
    const S = showContext(f);
    let rec, lines, key2, path2, approval, name;
    if (src.kind === "screen") {
      rec = f.ledWalls?.[src.id];
      if (!rec) return null;
      name = rec.name;
      key2 = "screens";
      path2 = `/led/wall?screen=${rec.id}`;
      lines = screenLines(f, rec);
      approval = openChecks(issues, (i) => i.wallId === rec.id).text;
    } else if (src.kind === "rack") {
      rec = f.racks?.[src.id];
      if (!rec) return null;
      name = `${rackCode(rec)} ${rec.name ?? ""}`.trim();
      key2 = "ppu";
      path2 = `/production/rack?r=${rec.id}`;
      lines = rackLines(f, rec);
      approval = openChecks(issues, (i) => i.rackId === rec.id || String(i.text ?? "").includes(rec.name)).text;
    } else if (src.kind === "package") {
      rec = f.production?.systems?.[src.id];
      if (!rec) return null;
      name = rec.name;
      key2 = "ppu";
      path2 = `/production/${rec.dept}`;
      lines = packageLines(f, rec);
      approval = openChecks(issues, (i) => String(i.text ?? "").includes(rec.name)).text;
    } else if (src.kind === "loom") {
      rec = f.looms?.[src.id];
      if (!rec) return null;
      name = `${rec.code}${rec.name ? ` ${rec.name}` : ""}`;
      key2 = "cables";
      path2 = `/production/looms?tab=looms&loom=${rec.id}`;
      lines = loomLines(f, rec);
      approval = openChecks(issues, (i) => String(i.text ?? "").includes(rec.code)).text;
    } else return null;
    const link = recordLink(base, path2);
    return {
      kind: "recipe",
      discipline: key2,
      recordKey: `${src.kind}:${src.id}`,
      title: clip(`Recipe: ${name} (${workflow(key2).name})`, 120),
      lines,
      fields: {
        show: S.name,
        revision: S.revision,
        discipline: workflow(key2).name,
        record: `${src.kind} ${name} \xB7 ${src.id}`,
        link,
        owner: owner || NR,
        approval: `${approval}. Approval is not recorded in GENLOCK: confirm it on the Trello card.`,
        summary: `Configuration as GENLOCK holds it now. Unknown values say "${NR}"; library values marked estimated are not confirmed.`,
        evidence: link
      }
    };
  }
  function linkedCard(store, showId, recordKey) {
    return cleanCardUrl(store?.[showId]?.[recordKey]?.url) ? store[showId][recordKey] : null;
  }
  function withLinkedCard(store, showId, recordKey, url, title = "") {
    const u = cleanCardUrl(url);
    if (!u) return null;
    return { ...store, [showId]: { ...store?.[showId] ?? {}, [recordKey]: { url: u, title, at: (/* @__PURE__ */ new Date()).toISOString() } } };
  }

  // src/production/ui/trello.js
  var CARDS_KEY = "genlock.trello.cards";
  var MADE_KEY = "genlock.trello.made";
  var PAGES_URL = "https://dbergfeld.github.io/genlock/";
  var load = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k) || "null") ?? d;
    } catch {
      return d;
    }
  };
  var save3 = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
  var cardLinks = () => load(CARDS_KEY, {});
  function appBase2() {
    const set2 = load("genlock.eng.qrBase", null);
    if (set2) return set2;
    const { protocol, host } = location;
    if (!/^https?:$/.test(protocol) || /claudeusercontent|claude\.ai|frame\.localhost/.test(host)) return PAGES_URL;
    return location.href.split("#")[0];
  }
  var path = () => location.hash.replace(/^#/, "") || "/";
  function openTrello(url) {
    try {
      window.open(url, "_blank", "noopener,noreferrer");
      return true;
    } catch {
      toast(`The browser blocked the new tab. Trello address: ${url}`, true);
      return false;
    }
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
    }
    try {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return !!ok;
    } catch {
      return false;
    }
  }
  function openWorkflow(key2) {
    const t = cardTarget(key2, cardLinks());
    openTrello(t.url);
    if (!t.exact) toast(t.card ? `Opened the ${BOARD_NAME} board. Pick the "${t.card}" card. Link it once under Trello \u2192 Link workflow cards to open it directly.` : `Opened the ${BOARD_NAME} board: this page spans several workflow cards, so pick the one you need.`);
  }
  var state = null;
  var subs3 = /* @__PURE__ */ new Set();
  var set = (s) => {
    state = s;
    subs3.forEach((f) => f());
  };
  var openDialog = (s) => set({ mode: "followup", path: path(), ...s });
  var closeDialog = () => set(null);
  var ctx = { issues: () => [], why: () => "" };
  function TrelloHost(props) {
    if (props) ctx = { ...ctx, ...props };
    const R3 = A().React;
    const s = R3.useSyncExternalStore((f) => (subs3.add(f), () => subs3.delete(f)), () => state);
    return s ? h(TrelloDialog, { s }) : null;
  }
  function recipeDefault(f, p) {
    const q2 = new URLSearchParams(p.split("?")[1] ?? "");
    if (q2.get("screen") && f.ledWalls?.[q2.get("screen")]) return `screen:${q2.get("screen")}`;
    if (/^\/led\b/.test(p)) {
      const sel = load("oncue.screens.sel", null) ?? localStorage.getItem("oncue.screens.sel");
      if (sel && f.ledWalls?.[sel]) return `screen:${sel}`;
    }
    if (q2.get("r") && f.racks?.[q2.get("r")]) return `rack:${q2.get("r")}`;
    if (q2.get("loom") && f.looms?.[q2.get("loom")]) return `loom:${q2.get("loom")}`;
    return null;
  }
  function TrelloDialog({ s }) {
    const f = getFile();
    const [tab, setTab] = useState(s.mode);
    const issues = useMemo(() => {
      try {
        return ctx.issues() ?? [];
      } catch {
        return [];
      }
    }, [f]);
    const sources = useMemo(() => recipeSources(f), [f]);
    const [src, setSrc] = useState(() => recipeDefault(f, s.path) ?? (sources[0] ? `${sources[0].kind}:${sources[0].id}` : ""));
    const [owner, setOwner] = useState("");
    const base = appBase2();
    const draft0 = useMemo(() => {
      if (tab === "recipe") {
        const [kind, id] = src.split(":");
        return kind ? recipeDraft(f, { kind, id }, { base, issues, owner }) : null;
      }
      if (s.issue) return draftFromIssue(f, s.issue, { base, why: s.why ?? "" });
      return draftFromPage(f, { path: s.path, title: s.title || document.querySelector(".ocgn h1, main h1, main h2")?.textContent?.trim() || "", base });
    }, [tab, src, owner, s]);
    const [disc, setDisc] = useState(null);
    const key2 = disc ?? draft0?.discipline ?? null;
    const fullText = draft0 ? draftText({ ...draft0, fields: { ...draft0.fields, discipline: workflow(key2)?.name ?? draft0.fields.discipline } }) : "";
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [edited, setEdited] = useState(false);
    useEffect(() => {
      if (!edited) {
        const [t, ...rest] = fullText.split("\n");
        setTitle(t);
        setBody(rest.join("\n").replace(/^\n/, ""));
      }
    }, [fullText]);
    useEffect(() => {
      setEdited(false);
      setDisc(null);
    }, [tab, src]);
    const showId = f.show?.id ?? "";
    const [made, setMade] = useState(() => load(MADE_KEY, {}));
    const already = draft0 ? linkedCard(made, showId, draft0.recordKey) : null;
    const [paste, setPaste] = useState("");
    const [copyMsg, setCopyMsg] = useState(null);
    const target = cardTarget(key2, cardLinks());
    const bodyRef = A().React.useRef(null);
    useEffect(() => {
      const k = (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          closeDialog();
        }
      };
      document.addEventListener("keydown", k, true);
      return () => document.removeEventListener("keydown", k, true);
    }, []);
    const doCopy = async () => {
      const text = `${title}

${body}`;
      const ok = await copyText(text);
      if (ok) setCopyMsg({ ok: true, text: `Draft copied. In Trello, add a card${target.card ? ` beside or on "${target.card}"` : ""}: paste the first line as the title and the rest as the description. Nothing was created in Trello.` });
      else {
        bodyRef.current?.focus();
        bodyRef.current?.select();
        setCopyMsg({ ok: false, text: "This browser did not allow copying. The description is selected: press \u2318C (Ctrl+C), then copy the title the same way. Your draft is kept here." });
      }
    };
    const recordMade = () => {
      const next = withLinkedCard(made, showId, draft0.recordKey, paste, title);
      if (!next) return toast("That is not a Trello card link. It should look like https://trello.com/c/AbCd1234/\u2026", true);
      save3(MADE_KEY, next);
      setMade(next);
      setPaste("");
      toast("Card link saved on this device. GENLOCK will point to it next time instead of suggesting a new card.");
    };
    const tabs = [["followup", "Follow-up"], ["recipe", "Configuration recipe"], ["links", "Link workflow cards"]];
    const footer = tab === "links" ? null : F2(
      h(Btn, { primary: true, onClick: doCopy, disabled: !draft0 }, "Copy Trello card draft"),
      h(Btn, { onClick: () => openWorkflow(key2) }, target.exact ? `Open "${target.card}" card \u2197` : target.card ? `Open board to pick "${target.card}" \u2197` : "Open board to pick a card \u2197"),
      h("span", { className: "glp-sp" }),
      h(Btn, { onClick: closeDialog }, "Close")
    );
    return h(
      "div",
      { className: "glp glp-veil", onMouseDown: (e) => e.target === e.currentTarget && closeDialog() },
      h(
        "div",
        { className: "glp-modal glp-trello", role: "dialog", "aria-modal": "true", "aria-label": "Trello" },
        h(
          "header",
          null,
          h("h3", null, "Trello"),
          h("span", { className: "glp-dim" }, BOARD_NAME),
          h("span", { className: "glp-sp" }),
          h("a", { className: "glp-btn", "data-small": true, href: BOARD_URL, target: "_blank", rel: "noopener noreferrer" }, "Open board \u2197"),
          h(Btn, { small: true, onClick: closeDialog, "aria-label": "Close" }, "\xD7")
        ),
        h(
          "section",
          null,
          h("p", { className: "glp-trello-mode", role: "note" }, h("b", null, "Copy-draft mode. "), "GENLOCK has no Trello connection, so it never creates cards. Copy the draft and paste it into Trello yourself. GENLOCK stays the source of truth for the show."),
          h("div", { className: "glp-tabs", role: "tablist" }, tabs.map(([k, n]) => h("button", { key: k, type: "button", role: "tab", "aria-selected": tab === k, onClick: () => setTab(k) }, n))),
          tab === "links" ? h(CardLinks) : F2(
            tab === "recipe" && h(
              "div",
              { className: "glp-row" },
              h("label", { className: "glp-f" }, "Save a recipe from", sources.length ? h("select", { value: src, onChange: (e) => setSrc(e.target.value), "aria-label": "Record" }, sources.map((x2) => h("option", { key: `${x2.kind}:${x2.id}`, value: `${x2.kind}:${x2.id}` }, x2.label))) : h("span", { className: "glp-dim" }, "This show has no screens, racks, camera/PPU packages or looms yet.")),
              h("label", { className: "glp-f" }, "Owner", h("input", { value: owner, placeholder: "Who owns this recipe", onChange: (e) => setOwner(e.target.value) }))
            ),
            tab === "recipe" && h("p", { className: "glp-faint" }, "A recipe is a reference copy for Trello. It does not change this show, is not an active GENLOCK configuration, and is never applied to a show automatically."),
            draft0 && h(
              "div",
              { className: "glp-row" },
              h("label", { className: "glp-f" }, "Workflow card", h(
                "select",
                { value: key2 ?? "", onChange: (e) => setDisc(e.target.value || null), "aria-label": "Workflow card" },
                h("option", { value: "" }, "Not mapped: pick on the board"),
                WORKFLOW2.map((w) => h("option", { key: w.key, value: w.key }, w.name))
              )),
              h("span", { className: "glp-faint" }, target.exact ? "Linked card" : target.card ? "Card not linked yet: the board opens and you pick it" : "GENLOCK could not map this item to one card")
            ),
            already && h("p", { className: "gle-warn glp-trello-dup" }, "This item already has a Trello card: ", h("a", { href: already.url, target: "_blank", rel: "noopener noreferrer" }, already.title || already.url), ". A new draft may duplicate it."),
            draft0 ? F2(
              h("label", { className: "glp-f" }, "Card title (draft)", h("input", { value: title, onChange: (e) => {
                setEdited(true);
                setTitle(e.target.value);
              } })),
              h("label", { className: "glp-f" }, "Card description (draft, edit freely)", h("textarea", { ref: bodyRef, rows: 14, value: body, onChange: (e) => {
                setEdited(true);
                setBody(e.target.value);
              }, spellCheck: false })),
              copyMsg && h("p", { className: copyMsg.ok ? "glp-trello-ok" : "gle-warn", role: "status" }, copyMsg.text),
              h(
                "div",
                { className: "glp-row" },
                h(
                  "label",
                  { className: "glp-f", style: { flex: 1 } },
                  "Created the card in Trello? Paste its link so GENLOCK can point to it",
                  h("input", { value: paste, placeholder: "https://trello.com/c/\u2026", onChange: (e) => setPaste(e.target.value) })
                ),
                h(Btn, { small: true, onClick: recordMade, disabled: !paste.trim() }, "Save card link")
              )
            ) : tab === "recipe" ? null : h("p", { className: "glp-dim" }, "Nothing to draft here.")
          )
        ),
        footer && h("footer", null, footer)
      )
    );
  }
  function CardLinks() {
    const [v, setV] = useState(() => cardLinks());
    const [msg, setMsg] = useState(null);
    const bad = WORKFLOW2.filter((w) => v[w.key] && !cleanCardUrl(v[w.key]));
    const doSave = () => {
      if (bad.length) return setMsg({ ok: false, text: `Not a Trello card link: ${bad.map((w) => w.name).join(", ")}. A card link looks like https://trello.com/c/AbCd1234/\u2026` });
      const clean = Object.fromEntries(WORKFLOW2.filter((w) => v[w.key]).map((w) => [w.key, cleanCardUrl(v[w.key])]));
      save3(CARDS_KEY, clean);
      setV(clean);
      setMsg({ ok: true, text: `Saved on this device. ${Object.keys(clean).length} of ${WORKFLOW2.length} workflow cards link directly; the rest open the board.` });
    };
    return F2(
      h("p", { className: "glp-dim" }, "In Trello, open a workflow card and copy its link (Share \u2192 Copy link, or the address bar). Paste it here once and GENLOCK opens that card directly. Links are kept on this device only; they are not credentials and are not saved in the show file."),
      h("div", { className: "glp-trello-links" }, WORKFLOW2.map((w) => h(
        "label",
        { key: w.key, className: "glp-f" },
        h("span", null, w.name, h("small", { className: "glp-faint" }, ` \xB7 ${w.hint}`)),
        h("input", { value: v[w.key] ?? "", placeholder: "https://trello.com/c/\u2026", "aria-invalid": v[w.key] && !cleanCardUrl(v[w.key]) ? "true" : void 0, onChange: (e) => setV({ ...v, [w.key]: e.target.value }) })
      ))),
      msg && h("p", { className: msg.ok ? "glp-trello-ok" : "gle-warn", role: "status" }, msg.text),
      h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: doSave }, "Save card links"))
    );
  }
  function IssueTrelloBtn({ it, why }) {
    return h("button", { type: "button", className: "occk-fix glp-trello-btn", onClick: (e) => {
      e.preventDefault();
      e.stopPropagation();
      openDialog({ mode: "followup", issue: it, why });
    }, title: "Prepare a Trello follow-up for this check", "aria-label": `Trello follow-up: ${it.text}` }, "Trello");
  }
  function SectionTrelloBtn() {
    return h(
      "button",
      { type: "button", className: "ocgn-ic glp-trello-ic", onClick: () => openDialog({ mode: "followup" }), "aria-label": "Trello shortcuts for this page", title: "Trello: open the workflow card, prepare a follow-up or a recipe" },
      h(
        "svg",
        { viewBox: "0 0 16 16", width: 15, height: 15, fill: "none", stroke: "currentColor", strokeWidth: 1.6, "aria-hidden": "true" },
        h("rect", { x: 2, y: 2, width: 12, height: 12, rx: 2 }),
        h("rect", { x: 4.5, y: 4.5, width: 2.6, height: 6.5, rx: 0.6 }),
        h("rect", { x: 8.9, y: 4.5, width: 2.6, height: 4, rx: 0.6 })
      )
    );
  }
  function menuGroup(here) {
    const key2 = () => disciplineForRoute(path());
    return ["Trello", [
      { key: "trl-board", label: "Open GENLOCK Show Build board \u2197", href: here, act: () => openTrello(BOARD_URL) },
      { key: "trl-card", label: "Open the relevant workflow card \u2197", href: here, act: () => openWorkflow(key2()) },
      { key: "trl-follow", label: "Create Trello follow-up from this item\u2026", href: here, act: () => openDialog({ mode: "followup" }) },
      { key: "trl-copy", label: "Copy Trello card draft", href: here, act: async () => {
        const d = draftFromPage(getFile(), { path: path(), title: document.querySelector(".ocgn h1, main h1, main h2")?.textContent?.trim() || "", base: appBase2() });
        const ok = await copyText(draftText(d));
        if (ok) toast("Trello card draft copied (draft only, nothing was created in Trello). Paste it into a card on the board.");
        else openDialog({ mode: "followup" });
      } },
      { key: "trl-recipe", label: "Save as configuration recipe\u2026", href: here, act: () => openDialog({ mode: "recipe" }) },
      { key: "trl-links", label: "Link workflow cards\u2026", href: here, act: () => openDialog({ mode: "links" }) }
    ], { fold: true }];
  }
  function withTrello(groups, ctxArg) {
    if (!Array.isArray(groups)) return groups;
    const here = ctxArg?.here ?? "/";
    const g = menuGroup(here);
    const i = groups.findIndex((x2) => x2?.[0] === "Show file");
    return i < 0 ? [...groups, g] : [...groups.slice(0, i), g, ...groups.slice(i)];
  }

  // src/production/ui/index.js
  GLProd.ui = { views: VIEWS, View, Dashboard, NewShowScope, FoldGroup };
  Object.assign(hooks, {
    routeGate,
    menuGroups: (file, ctx2, dflt) => withTrello(menuGroups(file, ctx2, dflt), ctx2),
    navSplit,
    createLabel: (l, dflt) => createLabel(l, dflt),
    afterNewShow: (a, l) => afterNewShow(a, l),
    headerReady: () => h(HeaderReady),
    appMenuExtra: (props) => h(TrelloHost, props),
    issueTrello: (p) => h(IssueTrelloBtn, p),
    secActs: () => h(SectionTrelloBtn)
  });
  globalThis.GLProd = GLProd;
  if (typeof document !== "undefined") {
    if (document.head) injectCss();
    else document.addEventListener("DOMContentLoaded", injectCss);
  }
  var index_default = GLProd;
})();
