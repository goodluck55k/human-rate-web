const checkBtn = document.getElementById("checkBtn");
const inputText = document.getElementById("inputText");
const resultCard = document.getElementById("resultCard");

const humanRate = document.getElementById("humanRate");
const clicheLevel = document.getElementById("clicheLevel");
const emotionLevel = document.getElementById("emotionLevel");
const detailLevel = document.getElementById("detailLevel");
const roastText = document.getElementById("roastText");

const CLICHE_WORDS = ["首先", "其次", "最后", "综上", "因此", "总之", "本文", "通过", "进行", "研究", "分析", "得出", "表明"];
const EMOTION_WORDS = ["真的", "感觉", "有点", "其实", "我觉得", "好像", "居然", "竟然", "太", "特别", "挺"];
const TIME_WORDS = ["今天", "昨天", "刚刚", "晚上", "早上", "周末", "上周", "明天"];
const ACTION_WORDS = ["吃", "写", "跑", "看", "改", "做", "发", "问", "回", "买", "等"];

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countWordOccurrences(text, words) {
  let total = 0;
  for (const word of words) {
    const matches = text.match(new RegExp(escapeRegExp(word), "g"));
    total += matches ? matches.length : 0;
  }
  return total;
}

function countMatchedKinds(text, words) {
  let count = 0;
  for (const word of words) {
    if (text.includes(word)) {
      count += 1;
    }
  }
  return count;
}

function calcAverageSentenceLength(text) {
  const sentences = text
    .split(/[。！？；\n\r]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  if (sentences.length === 0) {
    return 0;
  }

  const totalLength = sentences.reduce((sum, part) => {
    return sum + part.replace(/\s/g, "").length;
  }, 0);

  return totalLength / sentences.length;
}

function getLevelByCount(count, highMin, midMin) {
  if (count >= highMin) {
    return "高";
  }
  if (count >= midMin) {
    return "中";
  }
  return "低";
}

function getDetailLevel(detailScore) {
  if (detailScore >= 12) {
    return "高";
  }
  if (detailScore >= 6) {
    return "中";
  }
  return "低";
}

function getRoastByScore(score) {
  let options = [];

  if (score <= 30) {
    options = [
      "这段话人味偏低，像在完成某种神秘任务。",
      "读完以后，我怀疑你是不是让课本替你发言了。",
      "语言很规范，规范到有点不像活人。"
    ];
  } else if (score <= 50) {
    options = [
      "有一点人味，但不多。",
      "看得出来你努力像个人说话了。",
      "这段文字像认真版机器人写的周记。"
    ];
  } else if (score <= 70) {
    options = [
      "还行，已经开始像人类表达了。",
      "有些句子挺自然，但套话还是没忍住。",
      "介于自己写的和端着写的之间。"
    ];
  } else if (score <= 85) {
    options = [
      "这段话挺有人味，像你本人会说出来的。",
      "可以，不端着的时候你写得顺眼多了。",
      "这次终于不像在写说明书了。"
    ];
  } else {
    options = [
      "人味很足，像一个有生活的人写的。",
      "这文字有呼吸感，甚至有点想继续看。",
      "恭喜，你暂时保住了人类身份。"
    ];
  }

  const randomIndex = Math.floor(Math.random() * options.length);
  return options[randomIndex];
}

function clampScore(score) {
  return Math.max(0, Math.min(100, score));
}

function analyzeText(text) {
  let score = 60;

  const clicheHits = countWordOccurrences(text, CLICHE_WORDS);
  const clichePenalty = Math.min(clicheHits * 3, 25);
  score -= clichePenalty;

  const emotionHits = countWordOccurrences(text, EMOTION_WORDS);
  const emotionBonus = Math.min(emotionHits * 4, 20);
  score += emotionBonus;

  let detailScore = 0;
  if (/\d/.test(text)) {
    detailScore += 8;
  }

  const timeKinds = countMatchedKinds(text, TIME_WORDS);
  const timeBonus = Math.min(timeKinds * 3, 9);
  detailScore += timeBonus;

  const actionKinds = countMatchedKinds(text, ACTION_WORDS);
  const actionBonus = Math.min(actionKinds * 2, 10);
  detailScore += actionBonus;

  score += detailScore;

  const avgSentenceLength = calcAverageSentenceLength(text);
  if (avgSentenceLength > 30) {
    score -= 10;
  } else if (avgSentenceLength > 20) {
    score -= 5;
  } else if (avgSentenceLength < 12) {
    score += 5;
  }

  score = clampScore(Math.round(score));

  return {
    score,
    clicheLevel: getLevelByCount(clicheHits, 5, 2),
    emotionLevel: getLevelByCount(emotionHits, 4, 2),
    detailLevel: getDetailLevel(detailScore),
    roast: getRoastByScore(score)
  };
}

checkBtn.addEventListener("click", () => {
  const text = inputText.value.trim();
  if (!text) {
    window.alert("先输入一段文字");
    return;
  }

  const result = analyzeText(text);

  humanRate.textContent = `${result.score}%`;
  clicheLevel.textContent = result.clicheLevel;
  emotionLevel.textContent = result.emotionLevel;
  detailLevel.textContent = result.detailLevel;
  roastText.textContent = result.roast;
  resultCard.hidden = false;
});
