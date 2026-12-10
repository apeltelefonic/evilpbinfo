#include <cstdio>
#include <string>
#include <vector>
#include <iostream>
static void rl(std::string&s){std::getline(std::cin,s);while(!s.empty()&&(s.back()=='\r'||s.back()=='\n'))s.pop_back();}
std::vector<int> pf(const std::string&s){std::vector<int>p(s.size(),0);for(size_t i=1;i<s.size();i++){int k=p[i-1];while(k&&s[i]!=s[k])k=p[k-1];if(s[i]==s[k])k++;p[i]=k;}return p;}

int main(){std::ios::sync_with_stdio(false);std::string p,t;rl(p);rl(t);auto f=pf(p+"#"+t);int m=p.size(),c=0;std::vector<int>pos;for(size_t i=m+1;i<f.size();i++)if(f[i]==m){c++;if(pos.size()<1000)pos.push_back(i-2*m+1);}
printf("%d\n",c);for(int x:pos)printf("%d ",x);puts("");}
