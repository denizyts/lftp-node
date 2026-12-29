# lftp-node

[![npm version](https://img.shields.io/npm/v/lftp-node.svg)](https://www.npmjs.com/package/lftp-node)
[![npm downloads](https://img.shields.io/npm/dm/lftp-node.svg)](https://www.npmjs.com/package/lftp-node)

[![NPM](https://nodei.co/npm/lftp-node.png)](https://www.npmjs.com/package/lftp-node)

lftp-node is a small FTP, FTPS and SFTP client for Node.js that wraps the [`lftp`](https://lftp.yar.ru/) command line tool. It was written to get around issues and restrictions in existing FTP/FTPS modules.

- List, download and upload files over FTP, FTPS and SFTP
- Directory listings returned as JSON
- Promise based
- No npm dependencies

## Installation

```
$ npm install lftp-node
```

### Install lftp

The `lftp` binary must be installed on the machine.

| Platform | Command |
| --- | --- |
| Ubuntu / Debian | `sudo apt install lftp` |
| Red Hat / CentOS / Fedora | `sudo yum install lftp` |
| macOS | `brew install lftp` |

`lftp` must be in your `PATH`. It is located automatically with `which` (or `where` on Windows), and the constructor throws an error if it is not found.

## Quick start

```javascript
const LftpWrapper = require('lftp-node');

const client = new LftpWrapper(
  'test.rebex.net',         // domain
  'demo',                   // user
  'password',               // password
  'false',                  // verify the SSL certificate: 'true' or 'false'
  990                       // port
);

client.ls('pub/example')
  .then((files) => console.log(files))
  .catch((error) => console.error(error));
```

## API

### `new LftpWrapper(domain, user, password, sslverifycertificate, port, protocol)`

| Parameter | Description |
| --- | --- |
| `domain` | Server host name |
| `user` | User name |
| `password` | Password |
| `sslverifycertificate` | `'true'` or `'false'`. Use `'false'` only for servers you trust, such as one with a self-signed certificate |
| `port` | Usually `990` for FTPS, `21` for FTP and `22` for SFTP |
| `protocol` | Optional: `ftps` (default), `ftp` or `sftp`. For `sftp`, the server's host key must already be in `known_hosts` |

### `ls(path)`

Resolves to an array with one object per entry in the remote directory.

```javascript
const files = await client.ls('pub/example');
```

```javascript
[
  {
    permissions: '-rw-------',
    number: '1',
    owner: 'demo',
    group: 'users',
    size: '379',
    month: 'Sep',
    day: '19',
    timeOrYear: '2023',
    name: 'readme.txt'
  }
  // ...
]
```

### `downloadFile(local_path, remote_path)`

Downloads a remote file. Include the file name in both paths.

```javascript
await client.downloadFile('/tmp/WinFormClient.png', 'pub/example/WinFormClient.png');
```

### `uploadFile(local_path, remote_path)`

Uploads a local file. Include the file name in both paths.

```javascript
await client.uploadFile('/tmp/report.txt', 'uploads/report.txt');
```

All methods return a promise that rejects with an error message if `lftp` fails.

## Notes

- The password is passed on the `lftp` command line, so other users on the same machine may see it in the process list.
- Arguments are passed to a shell command without escaping. Do not pass untrusted input, and avoid paths with spaces.

## Testing

Run `node src/example.js` in the repository to try all three protocols, or pass `ftp`, `ftps` or `sftp` to try one.

You can use one of these [public FTP test servers](https://www.smartftp.com/en-us/support/kb/2779), or run your own with [FileZilla Server](https://filezilla-project.org/download.php?type=server).

For more about lftp, see the [lftp manual](https://lftp.yar.ru/lftp-man.html).

## License

[MIT](https://choosealicense.com/licenses/mit/)
