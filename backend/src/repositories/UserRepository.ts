import { IUserRepository, IRegisterDTO, IUser } from "../types";
import User from "../models/User";

export class UserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<IUser | null> {
    const doc = await User.findOne({ email: email.toLowerCase() }).lean();
    if (!doc) return null;
    return { ...doc, _id: String(doc._id) } as IUser;
  }
  async findById(id: string): Promise<IUser | null> {
    const doc = await User.findById(id).lean();
    if (!doc) return null;
    return { ...doc, _id: String(doc._id) } as IUser;
  }
  async findByUsername(username: string): Promise<IUser | null> {
    const doc = await User.findOne({ username }).lean();
    if (!doc) return null;
    return { ...doc, _id: String(doc._id) } as IUser;
  }
  async create(data: IRegisterDTO): Promise<IUser> {
    const user = await User.create({ username: data.username, email: data.email.toLowerCase(), password: data.password });
    const obj = user.toObject();
    return { ...obj, _id: String(obj._id) } as IUser;
  }
  async existsByEmailOrUsername(email: string, username: string): Promise<boolean> {
    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] }).lean();
    return !!existing;
  }
}
