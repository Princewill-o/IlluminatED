import XCTest

final class IlluminatEDUITests: XCTestCase {
    override func setUpWithError() throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .landscapeLeft
    }

    func launch() -> XCUIApplication {
        let app = XCUIApplication()
        app.launch()
        XCTAssertTrue(app.buttons["home.play"].waitForExistence(timeout: 20))
        return app
    }

    func keep(_ name: String) {
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name; shot.lifetime = .keepAlways
        add(shot)
    }

    func testTheMenuIsSidewaysAndEverythingOnItCanBeTapped() {
        let app = launch()
        let window = app.windows.firstMatch.frame
        XCTAssertGreaterThan(window.width, window.height)
        for id in ["home.play", "home.careers", "home.certificates", "home.practice", "home.account", "home.settings"] {
            XCTAssertTrue(app.buttons[id].isHittable, id)
            XCTAssertTrue(window.contains(app.buttons[id].frame), "\(id) is cut off")
        }
        keep("1-menu")
    }

    /// Uses the live site. A slow connection must still leave a way back.
    func testPlayOpensTheWorldAndComesBack() {
        let app = launch()
        app.buttons["home.play"].tap()
        XCTAssertTrue(app.webViews.staticTexts.firstMatch.waitForExistence(timeout: 60))
        sleep(4)
        keep("2-play")
        app.buttons["platform.close"].firstMatch.tap()
        XCTAssertTrue(app.buttons["home.play"].waitForExistence(timeout: 10))
    }

    func testCareersOpensWithoutAnAccount() {
        let app = launch()
        app.buttons["home.careers"].tap()
        // The page itself, not just an empty frame.
        XCTAssertTrue(app.webViews.staticTexts.firstMatch.waitForExistence(timeout: 60))
        sleep(3)
        keep("3-careers")
        app.buttons["platform.close"].firstMatch.tap()
        XCTAssertTrue(app.buttons["home.play"].waitForExistence(timeout: 10))
    }

    func testOfflinePracticeCanBeFinished() {
        let app = launch()
        app.buttons["home.practice"].tap()
        let start = app.buttons["revision.mixed"]
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        for _ in 0..<4 where !start.isHittable { app.swipeUp() }
        start.tap()
        for _ in 0..<5 {
            let answer = app.buttons["revision.option.0"]
            XCTAssertTrue(answer.waitForExistence(timeout: 5))
            for _ in 0..<4 where !answer.isHittable { app.swipeUp() }
            answer.tap()
            let next = app.buttons["revision.next"]
            XCTAssertTrue(next.waitForExistence(timeout: 5))
            for _ in 0..<5 where !next.isHittable { app.swipeUp() }
            next.tap()
        }
        XCTAssertTrue(app.staticTexts["revision.result"].waitForExistence(timeout: 5))
        keep("4-practice")
    }

    func testFocusAndSettingsWorkWithoutSigningIn() {
        let app = launch()
        app.buttons["home.practice"].tap()
        let timer = app.buttons["revision.focus"]
        XCTAssertTrue(timer.waitForExistence(timeout: 5))
        timer.tap()
        let start = app.buttons["focus.start"]
        XCTAssertTrue(start.waitForExistence(timeout: 5))
        for _ in 0..<4 where !start.isHittable { app.swipeUp() }
        start.tap()
        let end = app.buttons["End this session"]
        XCTAssertTrue(end.waitForExistence(timeout: 5))
        for _ in 0..<4 where !end.isHittable { app.swipeUp() }
        end.tap()
        app.buttons["End without adding focus time"].tap()
        app.navigationBars.buttons.firstMatch.tap()
        XCTAssertTrue(app.buttons["panel.close"].waitForExistence(timeout: 5))
        app.buttons["panel.close"].tap()
        app.buttons["home.settings"].tap()
        XCTAssertTrue(app.buttons["My platform account"].waitForExistence(timeout: 5))
        keep("5-settings")
    }
}
