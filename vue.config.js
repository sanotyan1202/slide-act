const webpack = require('webpack');

module.exports = {
    devServer: {
        port: 8888,
        allowedHosts: 'all',
        client: {
            overlay: {
                warnings: false,
                errors: true,
                // vue-pdf が出す無害なエラーは画面に出さない
                // - ResizeObserver loop: サイズ監視（vue-resize-sensor）によるブラウザ警告
                // - Rendering cancelled: サイズ変更時に描画をやり直すための意図的なキャンセル
                runtimeErrors: (error) =>
                    !/ResizeObserver loop|Rendering cancelled/.test(error && error.message),
            },
        },
    },
    configureWebpack: {
        plugins: [
            // vue-pdf は `new (require('worker-loader!...pdf.worker.js'))()` と書かれている。
            // worker-loader v3 は既定で ES モジュール（{ default: Worker }）を返すため、
            // 旧来の形で返すように esModule: false を付ける。
            new webpack.NormalModuleReplacementPlugin(
                /^worker-loader!pdfjs-dist\/es5\/build\/pdf\.worker\.js$/,
                (resource) => {
                    resource.request = resource.request.replace(
                        /^worker-loader!/,
                        'worker-loader?{"esModule":false}!'
                    );
                }
            ),
        ],
    },
};
