/* @author denocan */

const { exec, execFileSync } = require('child_process');

function findLftp() {
    // $PATH: keeps Windows "where" from also searching the current directory.
    const [command, target] = process.platform === 'win32' ? ['where', '$PATH:lftp'] : ['which', 'lftp'];
    try {
        const output = execFileSync(command, [target], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        return output.split(/\r?\n/)[0].trim();
    } catch {
        throw new Error('lftp was not found. Install it and make sure it is in your PATH.');
    }
}

class LftpWrapper {

    constructor(domain, user, password, sslverifycertificate, port, protocol = 'ftps') {
        const lftpPath = findLftp();
        // lftp reports "Login incorrect" when a server refuses keyboard-interactive before trying password.
        const sftpSettings = protocol === 'sftp'
            ? "set sftp:connect-program 'ssh -a -x -o PreferredAuthentications=publickey,password'; "
            : '';
        this.base_cmd = '"' + lftpPath + '" -e "' + sftpSettings + 'set ssl:verify-certificate ' + sslverifycertificate + '; open ' + protocol + '://' + user + ':' + password + '@' + domain + ':' + port + ' ;';
        this.consoleOutPut = '';
    }


    //executes lftp commands.
    async connectExec(param_cmd) {
        return new Promise((resolve, reject) => {
            exec(param_cmd, (error, stdout, stderr) => {
                if (error) {
                    // error.message contains the full command, including the password.
                    reject(`Error executing command: ${stderr || `exit code ${error.code}`}`);
                    return;
                }
                if (stderr) {
                    reject(`stderr: ${stderr}`);
                    return;
                }
                //console.log(`stdout: ${stdout}`);
                this.consoleOutPut = stdout;
                resolve(stdout);
            });
        });
    }

    async ls(path) {
        var cmd = this.base_cmd + ' cd ' + path + '; ls ; bye"';
        var jsonArray = [];
        var totalArray = [];
        await this.connectExec(cmd);
        //console.log(a);
        var lines = this.consoleOutPut.split('\n');
        for (var i = 0; i < lines.length; i++) {
            if (lines[i].length > 0) {
                var line = lines[i].split(/\s+/);
                var jsonObject = {
                    permissions: line[0],
                    number: line[1],
                    owner: line[2],
                    group: line[3],
                    size: line[4],
                    month: line[5],
                    day: line[6],
                    timeOrYear: line[7],
                    name: line.slice(8).join(' ')
                };
                jsonArray.push(jsonObject);
            }
        }

        totalArray = jsonArray;
        //console.log(totalArray);

        return totalArray;
    }

    //path must include file name. 
    async downloadFile(local_path, remote_path) {         //if local target path is not given it will download it directory of nodejs file.
        var cmd = this.base_cmd + ' get ' + remote_path + ' -o ' + local_path + '; bye"';
        await this.connectExec(cmd);
        return this.a;
    }

    async uploadFile(local_path, remote_path) {
        var cmd = this.base_cmd + ' put ' + local_path + ' -o ' + remote_path + '; bye"';
        await this.connectExec(cmd);
        return this.a;
    }


}



module.exports = LftpWrapper;