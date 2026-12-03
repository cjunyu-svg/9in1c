const obsPreferences = ObservationRecovery.preferences("ATC");

  // initialize data-array
	var data;
  var timestamp = [];
  var readyToRecord = false;
	function clearData(){
		data = [];
        timestamp = [];/*
		var startSTR = 'start';
		var stopSTR = 'stop';
		var numOfButtons = document.getElementById("divButtons").childElementCount;
		
		for(ii=0; ii<numOfButtons; ii++){
			data.push(['start' + parseInt(ii)]);
			data.push(['stop' + parseInt(ii)]);
		} */
	}
	clearData();	
  //console.log(data);		
  
  var tmp;
  var ticks = 0;
  var masterRunning = false;
  var running = []; // as many as buttons
  var nowTimeTicks = 0;
  var startTime;

  /*
  function forTest(){//add extra seconds to see the result
    var mySec = document.getElementById("Secs").value;
    console.log(mySec);
    ticks += parseInt(mySec);
  }

  // Add button
  function addButton(name) {
    if (masterRunning) return alert("No adding buttons while timer is running!");
    buttons = document.getElementById("divButtons")
    var numOfButtons = buttons.childElementCount;
    if (numOfButtons < 12) {
      var id = "b" + parseInt(numOfButtons);
      var functionName = "timeStamp('" + parseInt(numOfButtons) + "')";
      var btn = document.createElement("BUTTON");
      btn.i
      btn.id = id;
      btn.className = "buttonMain";
      btn.setAttribute("onclick", functionName);
      if (name == undefined) {
        btn.innerHTML = numOfButtons;
        document.getElementById("divButtons").appendChild(btn);
        saveButtons()
      }
      else {
        btn.innerHTML = name;
        document.getElementById("divButtons").appendChild(btn);
      }

      data.push(['start' + parseInt(numOfButtons)]);
      data.push(['stop' + parseInt(numOfButtons)]);
      running.push(false);

    }
    else { alert("12 buttons max!\nIf you need more open another timer."); }
  }

  // Remove Button
  function removeButton() {
    if(masterRunning) return alert("No removing buttons while timer is running!");
    buttons = document.getElementById("divButtons")
    var numOfButtons = buttons.childElementCount;
    if(numOfButtons>2){
      var id = "b" + parseInt(numOfButtons-1);
      removed = document.getElementById(id);
      buttons.removeChild(removed);
      data.splice(data.length-2, 2);
      running.pop();
      saveButtons();
    }
    else {alert("Timer has to have atleast two buttons!");}
  }

  // Rename buttons
  function renameButtons() {
    buttons = document.getElementById("divButtons")
    var numOfButtons = buttons.childElementCount;
    // for-looppi kaikille napeille
    for(ii=0; ii<numOfButtons; ii++){
      var tmpId = "b" + parseInt(ii);
      var tmpButton = document.getElementById(tmpId);
      var txt = prompt("Please enter text for button", tmpButton.innerHTML);
      //if (txt.length > 30) {txt = txt.substring(0,29) + "...";} // Ei hyvä tapa, ei skaalaudu
      tmpButton.innerHTML = txt;
    }
    saveButtons();
  }

  function myRename(btnID){
    alert(btnID);
    var txt = prompt("Please enter text for button", this.innerHTML);
    document.getElementById(btnID).innerHTML = txt;
  }
  */

  // Original timer by Leon Williams @
  // https://stackoverflow.com/questions/29971898/how-to-create-an-accurate-timer-in-javascript
  /**
   * Self-adjusting interval to account for drifting
   * 
   * @param {function} workFunc  Callback containing the work to be done
   *                             for each interval
   * @param {int}      interval  Interval speed (in milliseconds) - This 
   * @param {function} errorFunc (Optional) Callback to run if the drift
   *                             exceeds interval
   */
  function AdjustingInterval(workFunc, interval, errorFunc) {
    var that = this;
    var expected, timeout;
    this.interval = interval;

    this.start = function() {
        expected = Date.now() + this.interval;
        timeout = setTimeout(step, this.interval);
    }

    this.stop = function() {
        clearTimeout(timeout);
        //stopAll();
    }
    
    this.clear = function(skipConfirmation) {
       var elem = document.getElementById("bM");
      if(skipConfirmation !== true && !confirm('確定清除本次紀錄與本機暫存？這個動作無法復原。')) return;
      ticker.stop();
      $("#bM").removeClass("btn-warning");
      $("#bM").addClass("btn-primary");
      elem.textContent = "開始觀課";
      elem.disabled = false;
      $("#bM").removeClass("disabled");
      masterRunning = false;
      //stopAll();
      ticks = 0;
      document.getElementById("MasterTime").innerHTML = "00:00";
      document.getElementById("recordText").value = "";
      document.getElementById("divTable").innerHTML = "";
      document.getElementById("recordTime").innerHTML = "00:00:00";
      document.getElementById("startRecord").innerHTML = "寫一筆記錄";
      $("#startRecord").addClass("disabled");
      $("#sendRecord").addClass("disabled");
      document.getElementById("recordText").disabled = true;
      $("#inserTime").addClass("disabled");
      readyToRecord = false;
      nowTimeTicks = 0;
      clearData();
      clearTimeline();
    }

    function step() {
        var drift = Date.now() - expected;
        if (drift > that.interval) {
            // You could have some default stuff here too...
            if (errorFunc) errorFunc();
        }
        workFunc();
        expected += that.interval;
        timeout = setTimeout(step, Math.max(0, that.interval-drift));
    }
  }

  // Define the work to be done
  var doWork = function() {
    ++ticks;
    var minutes = Math.floor(ticks/60);
    var seconds = ticks - (60*minutes);
    if (seconds.toString().length < 2){seconds = '0' + seconds.toString()}
    if (minutes.toString().length < 2){minutes = '0' + minutes.toString()}
    document.getElementById("MasterTime").innerHTML = minutes + ':' + seconds;
  };

  // Define what to do if something goes wrong
  var doError = function() {
      console.warn('The drift exceeded the interval.');
  };

  // (The third argument is optional)
  var ticker = new AdjustingInterval(doWork, 1000, doError);

  function masterStartStop() {
    var elem = document.getElementById("bM");
    if (masterRunning == false){
      ticker.start();
      $("#bM").removeClass("btn-primary");
      $("#bM").addClass("btn-warning");
      $("#startRecord").removeClass("disabled");
      
      elem.textContent = "結束觀課";
      masterRunning = true;
      startTime = Date.now();
    } else {
      if (readyToRecord && document.getElementById("recordText").value.trim()) {
        alert("還有一筆未送出的草稿。請先送出紀錄，或清空草稿再結束。");
        document.getElementById("recordText").focus();
        return;
      }
      ticker.stop();
      $("#bM").removeClass("btn-warning");
      $("#bM").addClass("btn-primary");
      $("#bM").addClass("disabled");
      elem.textContent = "已結束";
      elem.disabled = true;
      masterRunning = false;
      
      $("#sendRecord").addClass("disabled");
      $("#startRecord").addClass("disabled");
      document.getElementById("recordText").disabled = true;
      $("#inserTime").addClass("disabled");
    }
  }
  function inserTime(){
      var time = new Date(startTime + ticks * 1000);
      var h = time.getHours()<10 ? "0" + time.getHours() : time.getHours();
      var m = time.getMinutes()<10 ? "0" + time.getMinutes() : time.getMinutes();
      var s = time.getSeconds()<10 ? "0" + time.getSeconds() : time.getSeconds();
      document.getElementById("recordText").value += " " + h + ":" + m + ":" + s + " ";
      document.getElementById("recordText").focus();
      timestamp.push(ticks);
  }
  /*
  function getNowTime(){
    var time = new Date();
    var h = time.getHours()<10 ? "0" + time.getHours() : time.getHours();
    var m = time.getMinutes()<10 ? "0" + time.getMinutes() : time.getMinutes();
    nowTime = h + ":" + m;
  }*/

  /*
  function stopAll(){
    for (var ii = 0; ii<running.length; ii++){
      if (running[ii] == true){
        tmp = 'stop' + ii;
        for(var k = 0; k < data.length; k++){
          if(data[k][0] == tmp){
            found = k;
          }
        }
        data[found].push(ticks);
        document.getElementById("b" + ii).style.background =  "#009bff";
        running[ii] = false;
      }
    }
  }
  function timeStamp(input) {
    var idx = parseInt(input)
    var found = false;
    if (running[idx] == false) {
      tmp = 'start' + input;
      for(var k = 0; k < data.length; k++){
        if(data[k][0] == tmp){
          found = k;
        }
      }		
      data[found].push(ticks);
      document.getElementById("b" + input).style.background =  "#3ddc97";
      running[idx] = true;
      }
    else {
      tmp = 'stop' + input;
      for(var k = 0; k < data.length; k++){
        if(data[k][0] == tmp){
          found = k;
        }
      }
      data[found].push(ticks);
      document.getElementById("b" + input).style.background =  "#009bff";
      running[idx] = false;
    }
  }*/
$(document).keydown(function(e){
    if (e.originalEvent?.isComposing || document.getElementById("obs-original").inert) return;
    if(masterRunning && e.ctrlKey && e.which === 13) {
        $("#startRecord").click();
        e.preventDefault();
    }
});
$("#recordText").keydown(function(e){
    if (e.originalEvent?.isComposing || document.getElementById("obs-original").inert) return;
    if(e.shiftKey && e.which === 13){
        $("#sendRecord").click();
        e.preventDefault();
    }else if(e.ctrlKey && e.shiftKey && e.which === 84){
        $("#inserTime").click();
        e.preventDefault();
    }
});

  function startRecord(input){
    if(!masterRunning){
      alert("請先開始觀課。")
      return;
    }
    nowTimeTicks = ticks;
    document.getElementById("recordTime").innerHTML = ticksToTimeString(ticks);

    if(readyToRecord){
      document.getElementById("recordText").focus();
    }else {
      readyToRecord = !readyToRecord;
      document.getElementById("startRecord").innerHTML = "更新記錄時間";
      document.getElementById("recordText").disabled = false;
      $("#inserTime").removeClass("disabled");
      $("#sendRecord").removeClass("disabled");
      document.getElementById("recordText").focus();
    }
  }
  function sendRecord(input){
    if(!masterRunning){
      alert("請先開始觀課。")
      return;
    }
    if(readyToRecord){
      readyToRecord = false;
      document.getElementById("startRecord").innerHTML = "寫一筆記錄";
      var recordText = '"'+document.getElementById("recordText").value.replace(/"/g,'""')+'"';
      data.push([nowTimeTicks,ticks,recordText]);
      $("#sendRecord").addClass("disabled");
      document.getElementById("recordText").disabled = true;
      $("#inserTime").addClass("disabled");
      document.getElementById("recordText").value = "";
    }else{
      alert("請先點選開始記錄後才能送出記錄資料。");
    }
  }

  function transpose(inputArray) {
    // find length of longest inner array
    var len = 0;
    for(ii=0; ii<inputArray.length; ii++){
      var inputLen = inputArray[ii].length;
      if(inputLen > len){len = inputLen};
    }
    // if inner arrays length less than longest, add necessary nulls
    for(ii=0; ii<inputArray.length; ii++){
      var diff = len - inputArray[ii].length;
      console.log(diff);
      if(diff>0){
        for(jj=0; jj<diff; jj++){inputArray[ii].push(null)}
        }
    }
    // return transposed array
    return inputArray[0].map((col, c) => inputArray.map((row, r) => inputArray[r][c]));
  }

  // Saving data as csv-file, default filename is current date 
  var filename = new Date().toLocaleDateString();
  document.getElementById("filename").value = filename;

  function getData(){
    // 檢查資料有效性
    if (!data || data.length === 0) {
        alert("還沒有已送出的紀錄。");
        return;
    }

    // 1. 定義表頭
    const header = ['序數', '開始記錄時間', '送出時間', '記錄文字'];
    // SheetJS 需要一個包含所有資料的二維陣列 (包括表頭)
    const sheetData = [header];

    // 2. 轉換資料格式 (將 ticks 轉換為時間，並加入序數)
    data.forEach((infoArray, index) => {
        // infoArray[0] 和 infoArray[1] 假定是 ticks 數值
        // infoArray[2] 假定是記錄文字
        const row = [
            index + 1,                                // 序數
            ticksToTimeString(infoArray[0]),          // 開始記錄時間 (已轉換)
            ticksToTimeString(infoArray[1]),          // 送出時間 (已轉換)
            infoArray[2]                              // 記錄文字
        ];
        sheetData.push(row);
    });

    // 3. 檔案名稱消毒與組裝
    const safeFilename = filename.replace(/[\\/:*?"<>|]/g, '_');
    const fullFilename = `ATC_${safeFilename}.xlsx`;

    // 4. 建立工作簿 (Workbook) 與工作表 (Worksheet)
    const workbook = XLSX.utils.book_new();
    // 使用 aoa_to_sheet 將二維陣列轉換為工作表
    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

    // 將工作表加入工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // 5. 寫入檔案並觸發下載 (SheetJS 會自動處理瀏覽器下載行為)
    XLSX.writeFile(workbook, fullFilename);
}
    /* if(data.length == 0){
      alert("還沒有已送出的紀錄。");
      return;
    }
    dataT = data;
  // Building the CSV from the Data two-dimensional array
  // Each column is separated by "," and new line "\n" for next row
    var csvContent = '序數,開始記錄時間,送出時間,記錄文字\n';
    dataT.forEach(function(infoArray, index) {
      var dataString = "";
      dataString += ticksToTimeString(infoArray[0]) + ",";
      dataString += ticksToTimeString(infoArray[1]) + ",";
      dataString += infoArray[2];
      csvContent += (index+1) + ',' +  dataString + '\n';
    });
    download(csvContent, 'ATC_' + filename + '.csv', 'text/csv;encoding:utf-8'); 
  }*/
  // Original function for downloading csv by Arne H. Bitubekk @
  // https://stackoverflow.com/questions/14964035/how-to-export-javascript-array-info-to-csv-on-client-side
  // The download function takes a CSV string, the filename and mimeType as parameters
  /* function download(content, fileName, mimeType) {
    var a = document.createElement('a');
    mimeType = mimeType || 'application/octet-stream';
    if (navigator.msSaveBlob) { // IE10
      navigator.msSaveBlob(new Blob(["\uFEFF" + content], {
        type: mimeType
      }), fileName);
    } else if (URL && 'download' in a) { //html5 A[download]
      a.href = URL.createObjectURL(new Blob(["\uFEFF" + content], {
        type: mimeType
      }));
      a.setAttribute('download', fileName);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      location.href = 'data:application/octet-stream,' + encodeURIComponent(content); // only this mime type is supported
    }
  } */
    

  /*
  function saveButtons() {
    var  buttonNames = [];
    buttons = document.getElementById("divButtons")
    var numOfButtons = buttons.childElementCount;
    // for-looppi kaikille napeille
    for(ii=0; ii<numOfButtons; ii++){
      var tmpId = "b" + parseInt(ii);
      var tmpButton = document.getElementById(tmpId);
      buttonNames.push(tmpButton.innerHTML);
    }
    obsPreferences.buttonNames = JSON.stringify(buttonNames);
    console.log(buttonNames);
  }*/

  function delLocal(){
    obsPreferences.clear();
  }

  window.addEventListener("online", function (event) {
    event.stopPropagation();
    console.log("網路已重新連線，但不會自動刷新頁面");
});


document.addEventListener("DOMContentLoaded", () => {
    const {el, str, num, bool, obj, list, clock} = ObservationRecovery;
    const draft = el("recordText");
    const template = el("obs-template");
    function showRecordControls(enabled) {
        $("#startRecord").toggleClass("disabled", !enabled).text(readyToRecord ? "更新記錄時間" : "寫一筆記錄");
        $("#inserTime, #sendRecord").toggleClass("disabled", !enabled || !readyToRecord);
        draft.disabled = !enabled || !readyToRecord;
    }
    const start = startRecord;
    startRecord = function () {
        start();
        if (readyToRecord && !draft.value && template.value) draft.value = template.value;
    };
    el('filename').addEventListener('input', () => { filename = el('filename').value; });
    const original = el("obs-original");
    const mainButton = el("bM");
    const resume = el("obs-resume");
    const actions = [el("startRecord"), el("inserTime"), el("sendRecord")];
    function renderControls() {
        const paused = original.inert;
        for (const button of actions) button.disabled = paused || button.classList.contains("disabled");
        mainButton.disabled = paused || mainButton.classList.contains("disabled");
        const writing = masterRunning && readyToRecord && !paused;
        document.body.dataset.writing = String(writing);
        const text = `已送出 ${data.length} 筆紀錄`;
        if (el("atc-count").textContent !== text) el("atc-count").textContent = text;
    }
    const stateObserver = new MutationObserver(renderControls);
    stateObserver.observe(original, {attributes: true, attributeFilter: ["inert"]});
    for (const button of [...actions, mainButton]) {
        stateObserver.observe(button, {attributes: true, attributeFilter: ["class"]});
    }
    const viewport = window.visualViewport;
    function fitKeyboard() {
        const offset = viewport && Math.abs(viewport.scale - 1) < .05
            ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
            : 0;
        document.documentElement.style.setProperty("--keyboard-offset", offset + "px");
        const top = viewport && Math.abs(viewport.scale - 1) < .05
            ? Math.max(0, viewport.offsetTop) : 0;
        document.documentElement.style.setProperty("--visual-top", top + "px");
    }
    if (viewport) {
        viewport.addEventListener("resize", fitKeyboard);
        viewport.addEventListener("scroll", fitKeyboard);
        fitKeyboard();
    }
    ObservationRecovery.install("ATC", {
        config: () => ({template: template.value}),
        validConfig: c => obj(c) && str(c.template),
        apply: c => { template.value = c.template; },
        capture: () => masterRunning || $("#bM").hasClass("disabled") || data.length
            ? {phase: masterRunning ? "active" : "stopped",
                data: {data, timestamp, readyToRecord, ticks, nowTimeTicks, startTime, draft: draft.value}}
            : null,
        validState: s => obj(s) && num(s.ticks) && num(s.nowTimeTicks) && num(s.startTime) &&
            bool(s.readyToRecord) && str(s.draft) && list(s.timestamp, num) &&
            list(s.data, row => list(row, () => true, 3, 3) && num(row[0]) && num(row[1]) && str(row[2])),
        reset: () => ticker.clear(true),
        restore(s, phase) {
            ({data, timestamp, readyToRecord, ticks, nowTimeTicks, startTime} = s);
            draft.value = s.draft;
            masterRunning = phase === "active";
            const main = el("bM");
            main.textContent = masterRunning ? "結束觀課" : "已結束";
            main.disabled = !masterRunning;
            main.classList.toggle("disabled", !masterRunning);
            main.classList.toggle("btn-warning", masterRunning);
            el("MasterTime").textContent = clock(ticks);
            el("recordTime").textContent = ticksToTimeString(nowTimeTicks);
            showRecordControls(masterRunning);
        },
        resume: () => ticker.start()
    });
    resume.addEventListener("click", () => {
        renderControls();
        (readyToRecord ? draft : mainButton).focus();
    });
    renderControls();
});
