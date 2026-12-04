
const registerCommands = require('./deploy-commands');

async function start() {
  await registerCommands();
  console.log('コマンド登録完了。Botを起動します。');
  require('./index');
}

start().catch(error => {
  console.error('起動エラー:', error);
  process.exit(1);
});
