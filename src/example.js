// Usage: node src/example.js [ftp|ftps|sftp]
// Without an argument, all three run, each against a public server.
//
// sftp needs the server's host key in known_hosts:
//   ssh-keyscan -p 22 test.rebex.net >> ~/.ssh/known_hosts

const LftpWrapper = require('./index');

//domain , user , password , sslverifycertificate , port , protocol (default ftps)
const createClient = {
    ftps: () => new LftpWrapper('test.rebex.net', 'demo', 'password', 'false', 990, 'ftps'),
    sftp: () => new LftpWrapper('test.rebex.net', 'demo', 'password', 'false', 22, 'sftp'),
    // Last, because lftp retries for a long time on networks that block plain FTP.
    ftp: () => new LftpWrapper('ftp.gnu.org', 'anonymous', 'anonymous', 'false', 21, 'ftp')
};

async function runExample(protocol) {
    const client = createClient[protocol]();

    const files = await client.ls('.');
    console.log(protocol, files);

    //First parameter is local_path , second parameter is remote path.
    //await client.downloadFile('/tmp/readme.txt', 'readme.txt');
    //await client.uploadFile('/tmp/report.txt', 'uploads/report.txt');
}

async function main() {
    const requested = process.argv[2];
    if (requested && !Object.hasOwn(createClient, requested)) {
        throw new Error(`Unknown protocol: ${requested}. Use ftp, ftps or sftp.`);
    }

    for (const protocol of requested ? [requested] : Object.keys(createClient)) {
        try {
            await runExample(protocol);
        } catch (error) {
            console.error(`${protocol} failed:`, error);
            process.exitCode = 1;
        }
    }
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
