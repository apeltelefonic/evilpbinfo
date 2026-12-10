#include <cstdio>
#include <cstring>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>s;char c[8];while(n--){scanf("%s",c);if(c[1]=='u'){long long x;scanf("%lld",&x);s.push_back(x);}else if(c[0]=='p'){if(!s.empty())s.pop_back();}else{if(s.empty())puts("GOALA");else printf("%lld\n",s.back());}}}
