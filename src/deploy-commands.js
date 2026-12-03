require('dotenv').config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('antiraid')
    .setDescription('荒らし対策Botの設定・状態管理')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) =>
      sub.setName('status').setDescription('現在の設定と状態を表示')
    )
    .addSubcommand((sub) =>
      sub
        .setName('logchannel')
        .setDescription('ログ送信先チャンネルを設定')
        .addChannelOption((opt) =>
          opt.setName('channel').setDescription('ログ用チャンネル').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('raidmode')
        .setDescription('レイドモード（新規参加者の自動制限）を切り替え')
        .addBooleanOption((opt) =>
          opt.setName('enabled').setDescription('有効にするか').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('toggle')
        .setDescription('各種自動対策のON/OFF切り替え')
        .addStringOption((opt) =>
          opt
            .setName('feature')
            .setDescription('対象機能')
            .setRequired(true)
            .addChoices(
              { name: 'スパム対策 (antiSpam)', value: 'antiSpam' },
              { name: '大量メンション対策 (antiMentions)', value: 'antiMentions' },
              { name: '招待リンク対策 (antiInvites)', value: 'antiInvites' }
            )
        )
        .addBooleanOption((opt) =>
          opt.setName('enabled').setDescription('有効にするか').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('whitelist')
        .setDescription('ホワイトリストの追加・削除')
        .addStringOption((opt) =>
          opt
            .setName('action')
            .setDescription('操作')
            .setRequired(true)
            .addChoices(
              { name: '追加', value: 'add' },
              { name: '削除', value: 'remove' }
            )
        )
        .addUserOption((opt) =>
          opt.setName('user').setDescription('対象ユーザー').setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('history')
        .setDescription('ユーザーの違反履歴とリスクスコアを確認')
        .addUserOption((opt) =>
          opt.setName('user').setDescription('対象ユーザー').setRequired(true)
        )
    )
    .toJSON(),
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('スラッシュコマンドを登録中...');
    if (process.env.GUILD_ID) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log('ギルドコマンドの登録が完了しました。');
    } else {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      console.log('グローバルコマンドの登録が完了しました。');
    }
  } catch (error) {
    console.error('コマンド登録エラー:', error);
  }
})();
