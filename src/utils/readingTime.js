module.exports = function (text) {
    const words = text.split(' ').length;
    const minutes = Math.ceil(words / 200); // 200 words per minute
    return minutes;
  };
  