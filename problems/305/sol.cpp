#include <cstdio>
#include <string>
#include <vector>
#include <iostream>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}
std::vector<int> pf(const std::string&s){std::vector<int>p(s.size(),0);for(size_t i=1;i<s.size();i++){int k=p[i-1];while(k&&s[i]!=s[k])k=p[k-1];if(s[i]==s[k])k++;p[i]=k;}return p;}

#include <algorithm>
int main(){std::string s;rl(s);std::string r(s.rbegin(),s.rend());auto p=pf(s+"#"+r);printf("%d\n",p.back());}
