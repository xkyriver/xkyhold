// European Portuguese, informal "tu" like the other XKYRIVER apps. Never
// "você" or "o seu". Vocabulary: "cópia de segurança", "palavra-passe".

export const ptPT: Record<string, string> = {
  // Shell
  Home: 'Início',
  Restore: 'Restaurar',
  Settings: 'Definições',
  Sections: 'Secções',
  Language: 'Idioma',
  Privacy: 'Privacidade',
  'Loading…': 'A carregar…',
  Dismiss: 'Fechar',
  'This browser is not supported': 'Este navegador não é suportado',
  'Open XkyHold in a recent version of Chrome, Edge, Firefox or Safari.':
    'Abre o XkyHold numa versão recente do Chrome, Edge, Firefox ou Safari.',
  'Today, {time}': 'Hoje, {time}',
  'Yesterday, {time}': 'Ontem, {time}',
  '{files} files': '{files} ficheiros',
  '1 file': '1 ficheiro',

  // Errors
  'That is not the right password or recovery key.': 'A palavra-passe ou a chave de recuperação não está correta.',
  'Your Google session expired. Sign in again to continue: nothing already sent is lost.':
    'A tua sessão Google expirou. Entra outra vez para continuar: o que já foi enviado não se perde.',
  'Part of this backup is damaged or missing in Google Drive.':
    'Parte desta cópia de segurança está danificada ou em falta no Google Drive.',
  'A folder could not be read. Check that it still exists.': 'Não foi possível ler uma pasta. Verifica se ainda existe.',
  'Google Drive refused the request. Your Drive may be full.':
    'O Google Drive recusou o pedido. O teu Drive pode estar cheio.',
  'Could not reach Google Drive. Check your connection and try again.':
    'Não foi possível contactar o Google Drive. Verifica a ligação e tenta novamente.',
  'Stopped.': 'Interrompido.',
  'Something went wrong. Please try again.': 'Algo correu mal. Tenta novamente.',
  'Your browser blocked the Google window. Allow pop-ups for this site and try again.':
    'O navegador bloqueou a janela do Google. Permite janelas pop-up para este site e tenta novamente.',
  'Could not sign in to Google. Please try again.': 'Não foi possível iniciar sessão no Google. Tenta novamente.',
  'This is not an XkyHold backup, or it was made by a newer version.':
    'Isto não é uma cópia de segurança do XkyHold, ou foi feita por uma versão mais recente.',
  'A backup with this name already exists. Choose another name.':
    'Já existe uma cópia de segurança com este nome. Escolhe outro nome.',
  'Choose at least one folder to save, in Settings.': 'Escolhe pelo menos uma pasta a guardar, nas Definições.',
  'XkyHold needs your permission to read your folders again.':
    'O XkyHold precisa novamente da tua permissão para ler as pastas.',

  // Notices
  'Backup complete: 1 file, {sent} sent to Google Drive.': 'Cópia concluída: 1 ficheiro, {sent} enviados para o Google Drive.',
  'Backup complete: {files} files, {sent} sent to Google Drive.':
    'Cópia concluída: {files} ficheiros, {sent} enviados para o Google Drive.',
  '{n} could not be read.': 'Não foi possível ler {n}.',
  'Restored {files} files ({size}).': '{files} ficheiros restaurados ({size}).',
  'Restored 1 file ({size}).': '1 ficheiro restaurado ({size}).',
  'Checked {files} files ({size}): every one is intact.': '{files} ficheiros verificados ({size}): estão todos intactos.',
  'Checked 1 file ({size}): it is intact.': '1 ficheiro verificado ({size}): está intacto.',
  '{platform} computer': 'Computador {platform}',
  'My computer': 'O meu computador',

  // Wizard
  'Step {n} of {total}': 'Passo {n} de {total}',
  'Keep your files safe': 'Mantém os teus ficheiros seguros',
  'XkyHold saves the folders you choose to your own Google Drive. Your files are encrypted on this computer first, so only you can read them.':
    'O XkyHold guarda as pastas que escolheres no teu próprio Google Drive. Os ficheiros são encriptados primeiro neste computador, por isso só tu os podes ler.',
  'This browser can restore files from a backup. To make backups, open XkyHold in Chrome or Edge on a computer.':
    'Este navegador pode restaurar ficheiros de uma cópia de segurança. Para fazer cópias, abre o XkyHold no Chrome ou no Edge num computador.',
  'Waiting for Google…': 'À espera do Google…',
  'Continue with Google': 'Continuar com o Google',
  'What is XkyHold?': 'O que é o XkyHold?',
  'XkyHold can only see the files it creates in your Drive. Nothing else.':
    'O XkyHold só vê os ficheiros que ele próprio cria no teu Drive. Mais nada.',
  'Your backup': 'A tua cópia de segurança',
  'Looking for your backups…': 'À procura das tuas cópias de segurança…',
  'Try again': 'Tentar novamente',
  'Connect to a backup you already have, or start a new one.': 'Liga-te a uma cópia que já tens, ou começa uma nova.',
  'Connect to a backup you already have. To start a new one, open XkyHold in Chrome or Edge on a computer.':
    'Liga-te a uma cópia que já tens. Para começar uma nova, abre o XkyHold no Chrome ou no Edge num computador.',
  'Start a new backup': 'Começar uma cópia nova',
  'There is no backup in this Google account yet.': 'Ainda não há nenhuma cópia de segurança nesta conta Google.',
  'To make one, open XkyHold in Chrome or Edge on a computer. Then you can restore from it here.':
    'Para fazer uma, abre o XkyHold no Chrome ou no Edge num computador. Depois podes restaurar a partir dela aqui.',
  'Look again': 'Procurar de novo',
  'Use another Google account': 'Usar outra conta Google',
  'Use another account': 'Usar outra conta',
  'Name of this backup': 'Nome desta cópia de segurança',
  'Use a different name on each computer.': 'Usa um nome diferente em cada computador.',
  Continue: 'Continuar',
  Back: 'Voltar',
  'Leave out…': 'Deixar de fora…',
  'Drop folders here': 'Larga pastas aqui',
  'Drop the folders to add them': 'Larga as pastas para as adicionar',
  'Files go inside a folder made with “New folder…”, so 1 file was not added.':
    'Os ficheiros vão dentro de uma pasta criada com «Nova pasta…», por isso 1 ficheiro não foi adicionado.',
  'Files go inside a folder made with “New folder…”, so {n} files were not added.':
    'Os ficheiros vão dentro de uma pasta criada com «Nova pasta…», por isso {n} ficheiros não foram adicionados.',
  '1 item added.': '1 item adicionado.',
  '{n} items added.': '{n} itens adicionados.',
  'The browser did not allow 1 item.': 'O navegador não permitiu 1 item.',
  'The browser did not allow {n} items.': 'O navegador não permitiu {n} itens.',
  '1 item was not added because there is already one with the same name.':
    '1 item não foi adicionado porque já existe outro com o mesmo nome.',
  '{n} items were not added because there are already others with the same names.':
    '{n} itens não foram adicionados porque já existem outros com os mesmos nomes.',
  'They were already in the list.': 'Já estavam na lista.',
  'Or drag folders or files into {name} from your file manager.':
    'Ou arrasta pastas ou ficheiros para dentro de {name} a partir do gestor de ficheiros.',
  'Add files…': 'Adicionar ficheiros…',
  'New folders and files next to the ones you chose are not added by themselves. To have them saved, keep them inside one of the folders you chose.':
    'Pastas e ficheiros novos ao lado dos que escolheste não entram sozinhos. Para que entrem, guarda-os dentro de uma das pastas escolhidas.',
  'Those files cannot be used.': 'Esses ficheiros não podem ser usados.',
  File: 'Ficheiro',
  '1 folder': '1 pasta',
  Empty: 'Vazia',
  '{n} folders': '{n} pastas',
  'Write a name without “/”.': 'Escreve um nome sem “/”.',
  'There is already a folder called {name}.': 'Já existe uma pasta chamada {name}.',
  'It only exists in your backup: nothing changes on your computer.':
    'Só existe na cópia de segurança: nada muda no teu computador.',
  'New folder…': 'Nova pasta…',
  'Folder name': 'Nome da pasta',
  'For example, Documents': 'Por exemplo, Documentos',
  'Put several folders together in your backup. It only exists in your backup: nothing changes on your computer.':
    'Junta várias pastas na tua cópia de segurança. Só existe na cópia: nada muda no teu computador.',
  Create: 'Criar',
  'Or drag folders here from your file manager. You can drag many at once.':
    'Ou arrasta pastas para aqui a partir do gestor de ficheiros. Podes arrastar várias de uma vez.',
  '1 folder added.': '1 pasta adicionada.',
  '{n} folders added.': '{n} pastas adicionadas.',
  'Your browser treats some folders as system folders, such as your personal folder, Documents or Desktop, and does not let you choose them whole. It may say they contain system files, even when they are empty. Choose the folders inside them instead.':
    'O navegador trata algumas pastas como pastas do sistema, como a tua pasta pessoal, Documentos ou Ambiente de trabalho, e não deixa escolhê-las inteiras. Pode dizer que têm ficheiros de sistema, mesmo que estejam vazias. Escolhe antes as pastas que estão dentro delas.',
  'For single files, make a “New folder…” and add them there. Changes you make to them are saved too, but new files are only included if you add them.':
    'Para ficheiros soltos, cria uma “Nova pasta…” e adiciona-os lá. As alterações que lhes fizeres também são guardadas, mas os ficheiros novos só entram se os adicionares.',
  'Left out: {list}': 'De fora: {list}',
  'Untick the folders you do not want in your backup.': 'Desmarca as pastas que não queres na cópia de segurança.',
  'Files already in earlier backups stay there until those backups are removed.':
    'Os ficheiros que já estão em cópias anteriores ficam lá até essas cópias serem removidas.',
  'This folder could not be read.': 'Não foi possível ler esta pasta.',
  'No folders inside.': 'Não há pastas aqui dentro.',
  'Open {name}': 'Abrir {name}',
  Folder: 'Pasta',
  Done: 'Concluído',
  'Folders to save': 'Pastas a guardar',
  'Choose the folders you want to keep safe. When the browser asks, pick “Allow on every visit” so you are not asked again.':
    'Escolhe as pastas que queres manter seguras. Quando o navegador perguntar, escolhe “Permitir em todas as visitas” para ele não voltar a perguntar.',
  'Protect your backup': 'Protege a tua cópia de segurança',
  'Your files are encrypted with this password before they leave this computer.':
    'Os ficheiros são encriptados com esta palavra-passe antes de saírem deste computador.',
  Password: 'Palavra-passe',
  'Confirm password': 'Confirmar palavra-passe',
  'Use at least {n} characters.': 'Usa pelo menos {n} caracteres.',
  'The two passwords are different.': 'As duas palavras-passe são diferentes.',
  'Next you will get a recovery key, in case you forget this password.':
    'A seguir recebes uma chave de recuperação, para o caso de te esqueceres desta palavra-passe.',
  'Creating your backup…': 'A criar a cópia de segurança…',
  'Create backup': 'Criar cópia de segurança',
  'Save your recovery key': 'Guarda a tua chave de recuperação',
  'If you forget your password, this key is the only other way to open your backup. It is shown only once.':
    'Se te esqueceres da palavra-passe, esta chave é a única outra forma de abrir a cópia de segurança. Só é mostrada uma vez.',
  Download: 'Transferir',
  Print: 'Imprimir',
  Copy: 'Copiar',
  Copied: 'Copiado',
  'I have saved my recovery key somewhere safe': 'Guardei a minha chave de recuperação num local seguro',
  Finish: 'Concluir',
  'Open “{name}”': 'Abrir “{name}”',
  'Recovery key': 'Chave de recuperação',
  'Use my password instead': 'Usar a palavra-passe',
  'I forgot my password': 'Esqueci-me da palavra-passe',
  'Opening your backup…': 'A abrir a cópia de segurança…',
  'Open backup': 'Abrir cópia de segurança',
  'XkyHold recovery key': 'Chave de recuperação do XkyHold',
  Backup: 'Cópia de segurança',
  'Keep this somewhere safe, away from your computer. Anyone who has it can open your backup.':
    'Guarda isto num local seguro, longe do computador. Quem a tiver pode abrir a tua cópia de segurança.',

  // Folders
  'No folders chosen yet.': 'Ainda não escolheste nenhuma pasta.',
  'Needs your permission to be read': 'Precisa da tua permissão para ser lida',
  'Counting files…': 'A contar ficheiros…',
  Allow: 'Permitir',
  Remove: 'Remover',
  'Remove {name}': 'Remover {name}',
  'Add folder…': 'Adicionar pasta…',
  'That folder cannot be used. Choose another one, such as a folder inside Documents.':
    'Essa pasta não pode ser usada. Escolhe outra, por exemplo uma pasta dentro de Documentos.',

  // Home
  'Connect to Google Drive to back up or restore.': 'Liga-te ao Google Drive para fazer cópias ou restaurar.',
  'Your backup could not be opened.': 'Não foi possível abrir a cópia de segurança.',
  'Backing up…': 'A fazer a cópia de segurança…',
  Stop: 'Parar',
  'Keep this page open until the backup finishes.': 'Mantém esta página aberta até a cópia terminar.',
  'Your files are safe': 'Os teus ficheiros estão seguros',
  'Last backup: {when}': 'Última cópia: {when}',
  'Welcome back': 'Olá de novo',
  'Connect to Google Drive to see your backups.': 'Liga-te ao Google Drive para ver as tuas cópias de segurança.',
  'No backup yet': 'Ainda sem cópia de segurança',
  'Make your first backup now.': 'Faz agora a tua primeira cópia.',
  'Back up now': 'Fazer cópia agora',
  'This browser can restore files. To make backups, open XkyHold in Chrome or Edge on a computer.':
    'Este navegador pode restaurar ficheiros. Para fazer cópias, abre o XkyHold no Chrome ou no Edge num computador.',
  '{n} files could not be read in the last backup.': 'Não foi possível ler {n} ficheiros na última cópia.',
  '1 file could not be read in the last backup.': 'Não foi possível ler 1 ficheiro na última cópia.',

  // Restore
  'Checking your backup…': 'A verificar a cópia de segurança…',
  'Restoring…': 'A restaurar…',
  'There is nothing to restore yet.': 'Ainda não há nada para restaurar.',
  'Pick a date to see what is inside.': 'Escolhe uma data para ver o que contém.',
  Check: 'Verificar',
  Location: 'Localização',
  'This folder is empty.': 'Esta pasta está vazia.',
  'Tick the files and folders you want back.': 'Assinala os ficheiros e as pastas que queres recuperar.',
  'Select all': 'Selecionar tudo',
  'Select none': 'Limpar seleção',
  'Download as .zip': 'Transferir em .zip',
  'Restore to a folder…': 'Restaurar para uma pasta…',
  'Restore {n} to a folder…': 'Restaurar {n} para uma pasta…',
  'Files restored to a folder get today’s date. A .zip keeps their original dates.':
    'Os ficheiros restaurados para uma pasta ficam com a data de hoje. O .zip mantém as datas originais.',
  'The .zip file keeps the original dates of your files.': 'O ficheiro .zip mantém as datas originais dos teus ficheiros.',
  '1 file ({size}) is in a .zip file in your downloads.': '1 ficheiro ({size}) está num ficheiro .zip nas tuas transferências.',
  '{files} files ({size}) are in a .zip file in your downloads.':
    '{files} ficheiros ({size}) estão num ficheiro .zip nas tuas transferências.',
  'There is not enough free space on this device for the .zip file.':
    'Não há espaço livre suficiente neste dispositivo para o ficheiro .zip.',

  // Reminder
  'You have not made a backup yet.': 'Ainda não fizeste nenhuma cópia de segurança.',
  'Your last backup was more than a day ago.': 'A última cópia de segurança foi há mais de um dia.',
  'Your last backup was {n} days ago.': 'A última cópia de segurança foi há {n} dias.',
  'Not now': 'Agora não',
  'Time for a backup': 'Está na altura de fazer uma cópia',
  'Removing old backups…': 'A remover cópias antigas…',
  'Your new backup is already safe.': 'A nova cópia já está segura.',
  'Repairing your backup…': 'A reparar a tua cópia de segurança…',
  'Some of its data is missing or damaged in Google Drive. XkyHold sends again everything this computer still has.':
    'Alguns dos dados estão em falta ou danificados no Google Drive. O XkyHold envia outra vez tudo o que este computador ainda tem.',
  'Checking your older backups…': 'A verificar as cópias mais antigas…',
  'Your backup needs repair': 'A tua cópia de segurança precisa de reparação',
  'A check found missing or damaged data in Google Drive. Make a new backup now: it sends again everything this computer still has.':
    'Uma verificação encontrou dados em falta ou danificados no Google Drive. Faz agora uma cópia nova: envia outra vez tudo o que este computador ainda tem.',
  'Part of this backup is damaged or missing in Google Drive. Make a new backup now: it sends again everything this computer still has.':
    'Parte desta cópia de segurança está danificada ou em falta no Google Drive. Faz agora uma cópia nova: envia outra vez tudo o que este computador ainda tem.',
  'This older backup is incomplete: some of its data was lost from Google Drive, and this computer no longer has it.':
    'Esta cópia mais antiga está incompleta: perderam-se alguns dos seus dados no Google Drive e este computador já não os tem.',
  'Some data was lost from Google Drive. Your new backup has everything it needs.':
    'Perderam-se alguns dados no Google Drive. A nova cópia tem tudo o que precisa.',
  'Check your backups again to make sure that nothing is missing.':
    'Verifica outra vez as tuas cópias para teres a certeza de que não falta nada.',
  '1 older backup is incomplete: this computer no longer has some of its files.':
    '1 cópia mais antiga está incompleta: este computador já não tem alguns dos seus ficheiros.',
  '{n} older backups are incomplete: this computer no longer has some of their files.':
    '{n} cópias mais antigas estão incompletas: este computador já não tem alguns dos seus ficheiros.',
  incomplete: 'incompleta',
  '1 old backup removed.': '1 cópia antiga removida.',
  '{n} old backups removed.': '{n} cópias antigas removidas.',
  'Another device is using this backup right now. Try again in a few minutes.':
    'Outro dispositivo está a usar esta cópia de segurança neste momento. Tenta novamente dentro de alguns minutos.',

  // Waiting
  'Opening the vault…': 'A abrir o cofre…',
  'Looking for the right key…': 'A procurar a chave certa…',
  'Leafing through old backups…': 'A folhear as cópias antigas…',
  'Traveling in time…': 'A viajar no tempo…',
  'Dusting the archive…': 'A limpar o pó ao arquivo…',
  'Reading the labels…': 'A ler as etiquetas…',
  'Counting the boxes…': 'A contar as caixas…',
  'Waking the archivist…': 'A acordar o arquivista…',
  'Turning the clock back…': 'A andar com o relógio para trás…',
  'Polishing the padlock…': 'A polir o cadeado…',
  'Following the breadcrumbs…': 'A seguir as migalhas…',
  'Looking under the mattress…': 'A espreitar debaixo do colchão…',
  'There is no internet connection. Check it to continue.': 'Não há ligação à internet. Verifica-a para continuar.',
  // Settings
  '{names} and {n} more': '{names} e mais {n}',
  'XkyHold never starts a backup by itself.': 'O XkyHold nunca inicia uma cópia sozinho.',
  'Older ones go to the Google Drive trash for 30 days.': 'As mais antigas ficam 30 dias no lixo do Google Drive.',
  'Not signed in to Google': 'Sem sessão iniciada no Google',
  'Your backup was not found there': 'A tua cópia não foi encontrada lá',
  'Data and account': 'Dados e conta',
  'Not asked in this browser': 'Não é pedida neste navegador',
  'Sign in to Google to change your password.': 'Entra no Google para alterares a palavra-passe.',
  'Remove from this browser': 'Remover deste navegador',
  'Your backup stays in Google Drive.': 'A tua cópia continua no Google Drive.',
  'By email, and you see everything it has.': 'Por email, e vês tudo o que leva.',
  'Remind me to back up': 'Lembrar-me de fazer cópia',
  Never: 'Nunca',
  'Every day': 'Todos os dias',
  'Every week': 'Todas as semanas',
  'Every {n} days': 'A cada {n} dias',
  'Keep backups': 'Manter cópias',
  Forever: 'Para sempre',
  'At least a year': 'Pelo menos um ano',
  'At least {n} months': 'Pelo menos {n} meses',
  'Google Drive': 'Google Drive',
  'Sign out of Google': 'Terminar sessão da Google',
  'Change password': 'Alterar palavra-passe',
  'Current password': 'Palavra-passe atual',
  'New password': 'Nova palavra-passe',
  Cancel: 'Cancelar',
  'Sign in again': 'Entrar de novo',
  'Choose another backup': 'Escolher outra cópia',
  'Nothing has been saved to this backup. Its first backup is made by the app for Windows or Linux that created it.':
    'Ainda não há nada guardado nesta cópia. A primeira cópia é feita pela app para Windows ou Linux que a criou.',
  'Your backup was not found': 'A tua cópia não foi encontrada',
  '“{name}” is no longer in your Google Drive. It may have been deleted there.':
    '“{name}” já não está no teu Google Drive. Pode ter sido apagada lá.',
  'If it is in the Drive trash, restore it there and look again. Your folders and settings stay as they are.':
    'Se estiver no lixo do Drive, restaura-a lá e procura de novo. As tuas pastas e definições ficam como estão.',
  'This backup is no longer in your Google Drive. It may have been deleted there.':
    'Esta cópia de segurança já não está no teu Google Drive. Pode ter sido apagada lá.',
  'Your password was changed.': 'A palavra-passe foi alterada.',
  'This browser': 'Este navegador',
  'Removes XkyHold’s settings from this browser. Your backup stays in Google Drive, and you can connect to it again with your password.':
    'Remove as definições do XkyHold deste navegador. A cópia de segurança continua no Google Drive, e podes voltar a ligar-te a ela com a palavra-passe.',
  'Remove from this browser…': 'Remover deste navegador…',
  Terms: 'Termos',
  'Source code': 'Código-fonte',
  'Yes, remove': 'Sim, remover',

  // Backups made by XkyHold-lx or XkyHold-wd (format 2)
  'This backup was made by the app for Windows or Linux (XkyHold-wd or XkyHold-lx). You can restore from it here, but not add to it.': 'Esta cópia de segurança foi feita pela app para Windows ou Linux (XkyHold-wd ou XkyHold-lx). Podes restaurar a partir dela aqui, mas não acrescentar nada.',
  '{n} symbolic links were not restored: a browser cannot create them. Download as .zip to keep them.': '{n} ligações simbólicas não foram restauradas: um navegador não as consegue criar. Transfere em .zip para as manter.',
  '{n} symbolic links are in the .zip as links.': '{n} ligações simbólicas estão no .zip como ligações.',
  '{n} items of a kind this version does not know were not restored.': '{n} itens de um tipo que esta versão não conhece não foram restaurados.',
  '{n} items got a changed name, because their names look the same here.': '{n} itens ficaram com outro nome, porque os nomes aparecem iguais aqui.',
  'This backup was made by the app for Windows or Linux (XkyHold-wd or XkyHold-lx). You can restore from it here; new backups to it are made by that app.': 'Esta cópia de segurança foi feita pela app para Windows ou Linux (XkyHold-wd ou XkyHold-lx). Podes restaurar a partir dela aqui; as cópias novas são feitas por essa app.',
  'another disk, not in the backup': 'outro disco, fora da cópia',
  'link': 'ligação',
  'The password of this backup is changed in the app that made it, XkyHold-wd or XkyHold-lx.': 'A palavra-passe desta cópia muda-se na app que a fez, o XkyHold-wd ou o XkyHold-lx.',
  'A new version is available.': 'Há uma versão nova.',
  'You can update when this finishes.': 'Podes atualizar quando isto terminar.',
  'Update': 'Atualizar',
  'To save those folders whole, settings and keys included, install the app for Linux:': 'Para guardar essas pastas inteiras, com configurações e chaves, instala a app para Linux:',
  'To save those folders whole, install the app for Windows:': 'Para guardar essas pastas inteiras, instala a app para Windows:',
  'Update to {version}': 'Atualizar para a {version}',

  // The Google account at the top, and moving to another one
  'Google account': 'Conta Google',
  'Signed in': 'Sessão iniciada',
  'Sign in': 'Iniciar sessão',
  'Not signed in': 'Sem sessão iniciada',
  'Change account…': 'Mudar de conta…',
  'Change Google account': 'Mudar de conta Google',
  'Your backup “{name}” stays in the Google Drive of {account}. You can come back to it whenever you want, with its password.': 'A tua cópia de segurança “{name}” fica no Google Drive de {account}. Podes voltar a ela quando quiseres, com a palavra-passe dela.',
  'Your backup “{name}” stays where it is. You can come back to it whenever you want, with its password.': 'A tua cópia de segurança “{name}” fica onde está. Podes voltar a ela quando quiseres, com a palavra-passe dela.',
  'Next, choose the other account and a backup there, or start a new one. Until you finish, nothing changes here.': 'A seguir, escolhe a outra conta e uma cópia que lá esteja, ou começa uma nova. Até terminares, nada muda aqui.',
  'Choose the account': 'Escolher a conta',
  'Stay with the current account': 'Ficar na conta atual',
  'You can change account when this finishes.': 'Podes mudar de conta quando isto terminar.',
  'Your backup is in the Google account {account}, and you signed in with another one. Sign in with that account, or choose “Change account…” at the top.': 'A tua cópia de segurança está na conta Google {account} e entraste com outra. Entra com essa conta, ou escolhe “Mudar de conta…” no topo.',
  'problem': 'problema',
  'Report copied.': 'Relatório copiado.',
  'The report could not be copied. Select the text and copy it yourself.': 'Não foi possível copiar o relatório. Seleciona o texto e copia-o tu.',
  'The report is long, so it was copied. Paste it into the email.': 'O relatório é longo, por isso foi copiado. Cola-o no email.',
  '(Paste the report here.)': '(Cola o relatório aqui.)',
  'Report a problem': 'Reportar um problema',
  'The report goes by email, from your own address, so we can answer you. We get nothing until you send it.': 'O relatório segue por email, a partir do teu endereço, para te podermos responder. Nada nos chega até tu o enviares.',
  'What happened, and what were you doing?': 'O que aconteceu e o que estavas a fazer?',
  'Include technical details': 'Incluir detalhes técnicos',
  'They help find the cause. They never have names of files or folders, your account, your password or your keys.': 'Ajudam a encontrar a causa. Nunca têm nomes de ficheiros ou pastas, a tua conta, a tua palavra-passe ou as tuas chaves.',
  'See the technical details': 'Ver os detalhes técnicos',
  'If neither opens, send the report to {address} yourself.': 'Se nenhum abrir, envia tu o relatório para {address}.',
  'Copy report': 'Copiar relatório',
  'Open in Gmail': 'Abrir no Gmail',
  'Other email app': 'Outro programa de email',
  'Help': 'Ajuda',
  'About': 'Sobre',
  'Version {v}': 'Versão {v}',
  'Version {v} is available': 'A versão {v} está disponível',
  'Published on {date}': 'Publicada a {date}',
  'XkyHold backs up the folders you choose to your own Google Drive, encrypted in your browser.':
    'O XkyHold guarda cópias das pastas que escolheres no teu Google Drive, encriptadas no teu navegador.',
  'Close': 'Fechar',

  // What's new
  'What’s new': 'Novidades',
  'New': 'Novo',
  'XkyHold has something new.': 'O XkyHold tem novidades.',
  'See what’s new': 'Ver novidades',
  'See all': 'Ver todas',
}
