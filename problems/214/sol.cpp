#include <iostream>
#include <string>
#include <cstdio>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}

#include <sstream>
#include <vector>
#include <algorithm>
int main(){std::string s,w;rl(s);std::istringstream in(s);std::vector<std::string>v;while(in>>w)v.push_back(w);
std::sort(v.begin(),v.end(),[](const std::string&a,const std::string&b){return a.size()!=b.size()?a.size()<b.size():a<b;});for(auto&x:v)printf("%s ",x.c_str());puts("");}
