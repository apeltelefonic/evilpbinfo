#include <cstdio>
#include <cstdlib>
#include <vector>
int main(){std::vector<long long>s;char tk[32];while(scanf("%31s",tk)==1){if((tk[0]=='+'||tk[0]=='-'||tk[0]=='*')&&!tk[1]){long long b=s.back();s.pop_back();long long a=s.back();s.pop_back();s.push_back(tk[0]=='+'?a+b:tk[0]=='-'?a-b:a*b);}else s.push_back(atoll(tk));}printf("%lld\n",s.back());}
