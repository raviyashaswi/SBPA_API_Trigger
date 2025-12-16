/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["salesui5dest/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
