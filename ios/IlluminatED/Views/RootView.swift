import SwiftUI

/// The title screen: one big way into the city, and the things that work without it.
struct RootView: View {
    enum Panel: String, Identifiable { case practice, focus, settings; var id: String { rawValue } }

    @EnvironmentObject private var platform: PlatformSession
    @EnvironmentObject private var progress: LocalProgress
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var panel: Panel?
    @State private var drift = false

    var body: some View {
        GeometryReader { space in
            ZStack(alignment: .leading) {
                Image("HomeArt").resizable().scaledToFill()
                    .frame(width: space.size.width + space.safeAreaInsets.leading + space.safeAreaInsets.trailing, height: space.size.height + space.safeAreaInsets.bottom + space.safeAreaInsets.top)
                    .scaleEffect(drift ? 1.07 : 1.0, anchor: .trailing).clipped().accessibilityHidden(true)
                    .ignoresSafeArea()
                LinearGradient(colors: [AppDesign.navy.opacity(0.94), AppDesign.navy.opacity(0.72), .clear], startPoint: .leading, endPoint: .init(x: 0.78, y: 0.5))
                    .ignoresSafeArea().accessibilityHidden(true)
                menu.padding(.horizontal, 26).padding(.vertical, 14)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(AppDesign.navy.ignoresSafeArea())
        .overlay(alignment: .topTrailing) { corner.padding(14) }
        .statusBarHidden()
        .onAppear { if !reduceMotion { withAnimation(.easeInOut(duration: 16).repeatForever(autoreverses: true)) { drift = true } } }
        .fullScreenCover(isPresented: $platform.presented, onDismiss: { platform.pauseMedia() }) {
            PlatformView().environmentObject(platform)
        }
        .fullScreenCover(item: $panel) { panel in
            NavigationStack {
                Group {
                    switch panel {
                    case .practice: PracticeView()
                    case .focus: FocusView()
                    case .settings: AppSettingsView()
                    }
                }
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button { self.panel = nil } label: { Label("Menu", systemImage: "chevron.left").labelStyle(.titleAndIcon) }.accessibilityIdentifier("panel.close") } }
            }
        }
        // Account pages open over the menu, so leave Settings first.
        .onChange(of: platform.presented) { _, open in if open { panel = nil } }
    }

    private var menu: some View {
        VStack(alignment: .leading, spacing: 0) {
            Spacer(minLength: 0)
            Text("IllumWorld").font(.system(size: 54, weight: .black, design: .rounded)).tracking(-2).foregroundStyle(.white)
                .minimumScaleFactor(0.6).lineLimit(1).accessibilityAddTraits(.isHeader)
            Text("Try a real job. Live your own story.").font(.title3.weight(.semibold)).foregroundStyle(.white.opacity(0.88))
            Button { platform.open(path: "/games/world") } label: {
                Label("Play", systemImage: "play.fill").font(.title2.weight(.black)).foregroundStyle(AppDesign.navy)
                    .frame(width: 210, height: 60).background(AppDesign.gold, in: RoundedRectangle(cornerRadius: 20))
                    .background(Color(red: 0.72, green: 0.5, blue: 0.05), in: RoundedRectangle(cornerRadius: 20).offset(y: 5))
            }
            .buttonStyle(PressStyle()).padding(.top, 18).accessibilityIdentifier("home.play")
            HStack(spacing: 10) {
                tile("Careers", "briefcase.fill", "home.careers") { platform.open(path: "/world") }
                tile("Pathways", "map.fill", "home.pathways") { platform.open(path: "/pathways") }
                tile("Certificates", "rosette", "home.certificates") { platform.open(path: "/world/my-work") }
                tile("Practice", "bolt.fill", "home.practice") { panel = .practice }
                tile("Focus", "timer", "home.focus") { panel = .focus }
            }.padding(.top, 20)
            Text(progress.results.isEmpty ? "Practice and Focus work offline. Accounts are for ages 13 and over." : "\(progress.results.count) offline \(progress.results.count == 1 ? "session" : "sessions") · \(progress.focusMinutes) min focused")
                .font(.footnote).foregroundStyle(.white.opacity(0.75)).padding(.top, 12)
            Spacer(minLength: 0)
        }.frame(maxWidth: 600, alignment: .leading)
    }

    private var corner: some View {
        HStack(spacing: 10) {
            round("person.crop.circle.fill", "My account", "home.account") { platform.open(path: "/me") }
            round("gearshape.fill", "Settings", "home.settings") { panel = .settings }
        }
    }

    private func tile(_ title: String, _ symbol: String, _ id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 6) {
                Image(systemName: symbol).font(.title3)
                Text(title).font(.caption.weight(.bold)).lineLimit(1).minimumScaleFactor(0.75)
            }
            .foregroundStyle(.white).frame(width: 88, height: 64)
            .background(.white.opacity(0.16), in: RoundedRectangle(cornerRadius: 17))
            .overlay(RoundedRectangle(cornerRadius: 17).strokeBorder(.white.opacity(0.22)))
        }.buttonStyle(PressStyle()).accessibilityIdentifier(id)
    }

    private func round(_ symbol: String, _ label: String, _ id: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol).font(.title3).foregroundStyle(.white).frame(width: 46, height: 46).background(.black.opacity(0.4), in: Circle())
        }.buttonStyle(PressStyle()).accessibilityLabel(label).accessibilityIdentifier(id)
    }
}

struct PressStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.scaleEffect(configuration.isPressed ? 0.95 : 1).animation(.spring(duration: 0.18), value: configuration.isPressed)
    }
}
