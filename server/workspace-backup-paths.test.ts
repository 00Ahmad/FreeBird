import { describe, expect, it } from "vitest";
import { movedHome, restoreWorkspacePaths } from "./workspace-backup-paths.ts";

// Rebased paths are joined with the platform's separator, so on Windows they come back with backslashes.
const slashes = (value: unknown) => JSON.parse(JSON.stringify(value).replaceAll("\\\\", "/"));

describe("restoreWorkspacePaths", () => {
  it("moves working folders in the old Mac home folder to the new one", () => {
    const paths = restoreWorkspacePaths("/Users/old/.freeraven", "/Users/new/.freeraven");
    const bot = { id: "bot", cwd: "/Users/old/raven/site", tasks: [
      { threadId: "t", cwd: "/Users/old/raven/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/old/.freeraven/task-workspaces/bot/w" },
    ] };
    paths.definitions(bot, "bot");
    expect(slashes(bot)).toEqual({ id: "bot", cwd: "/Users/new/raven/site", tasks: [
      { threadId: "t", cwd: "/Users/new/raven/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/new/.freeraven/task-workspaces/bot/w" },
    ] });
    expect(paths.text("Work in /Users/old/raven/site and /Users/old/.freeraven/files. Not /Users/older/x."))
      .toBe("Work in /Users/new/raven/site and /Users/new/.freeraven/files. Not /Users/older/x.");
    const message = { text: "hi", attachments: [{ path: "/Users/old/Desktop/a.png" }] };
    paths.message(message);
    expect(slashes(message.attachments[0]!.path)).toBe("/Users/new/Desktop/a.png");
    expect(paths.leftBehind()).toBeNull();
  });

  it("moves a Windows home folder the same way", () => {
    const paths = restoreWorkspacePaths("C:\\Users\\Old\\.freeraven", "D:\\Users\\New\\.freeraven");
    const room = { id: "room", cwd: "c:\\users\\old\\Projects\\site" };
    paths.definitions(room);
    expect(room.cwd.replaceAll("\\", "/")).toBe("D:/Users/New/Projects/site");
  });

  it("matches a Windows home folder whatever the case of Users", () => {
    expect(movedHome("C:\\users\\Old\\.freeraven", "D:\\Users\\New\\.freeraven")).toEqual(["C:\\users\\Old", "D:\\Users\\New"]);
  });

  it("moves a working folder whose name Windows reserves, like con, between Macs", () => {
    const bot = { cwd: "/Users/old/con/site" };
    const paths = restoreWorkspacePaths("/Users/old/.freeraven", "/Users/new/.freeraven");
    paths.definitions(bot, "bot");
    expect(slashes(bot.cwd)).toBe("/Users/new/con/site");
    expect(paths.text("See /Users/old/con/site")).toBe("See /Users/new/con/site");
    const escape = { cwd: "/Users/old/../root/site" };
    paths.definitions(escape, "bot");
    expect(escape.cwd).toBe("/Users/old/../root/site");
  });

  it("leaves paths outside the home folder as they are", () => {
    const room = { cwd: "/Volumes/work/site" };
    restoreWorkspacePaths("/Users/old/.freeraven", "/Users/new/.freeraven").definitions(room);
    expect(room.cwd).toBe("/Volumes/work/site");
  });

  it("moves nothing for the same home, a Cloud home, another kind of computer or a data folder set elsewhere", () => {
    expect(movedHome("/Users/ada/.freeraven", "/Users/ada/.freeraven")).toBeNull();
    expect(movedHome("/Users/ada/.freeraven", "/Users/Ada/.freeraven")).toBeNull();
    expect(movedHome("/Users/ada/.freeraven", "/var/lib/freeraven/ada/.freeraven")).toBeNull();
    expect(movedHome("/Users/ada/.freeraven", "/home/ada/.freeraven")).toBeNull();
    expect(movedHome("C:\\Users\\Ada\\.freeraven", "/Users/ada/.freeraven")).toBeNull();
    expect(movedHome("/Users/ada/data", "/Users/bo/data")).toBeNull();
    expect(movedHome("/home/ada/.freeraven", "/home/bo/.freeraven")).toEqual(["/home/ada", "/home/bo"]);
    const bot = { cwd: "/Users/ada/site" };
    restoreWorkspacePaths("/Users/ada/.freeraven", "/var/lib/freeraven/ada/.freeraven").definitions(bot);
    expect(bot.cwd).toBe("/Users/ada/site");
  });
});
