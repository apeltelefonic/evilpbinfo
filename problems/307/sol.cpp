#include <cstdio>
#include <string>
#include <vector>
#include <iostream>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}
std::vector<int> pf(const std::string&s){std::vector<int>p(s.size(),0);for(size_t i=1;i<s.size();i++){int k=p[i-1];while(k&&s[i]!=s[k])k=p[k-1];if(s[i]==s[k])k++;p[i]=k;}return p;}

int main(){std::string s;rl(s);int n=s.size();int i=0,j=1,k=0;while(i<n&&j<n&&k<n){char a=s[(i+k)%n],b=s[(j+k)%n];if(a==b){k++;continue;}if(a>b)i+=k+1;else j+=k+1;if(i==j)j++;k=0;}int st=std::min(i,j);
std::string r=s.substr(st)+s.substr(0,st);puts(r.c_str());}
