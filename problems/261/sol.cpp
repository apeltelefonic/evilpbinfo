#include <cstdio>
#include <string>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<std::string>v(n);for(auto&s:v){long long x;scanf("%lld",&x);s=std::to_string(x);}std::sort(v.begin(),v.end(),[](const std::string&a,const std::string&b){return a+b>b+a;});
if(v[0]=="0"){puts("0");return 0;}std::string r;for(auto&s:v)r+=s;puts(r.c_str());}
