#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<long long>s;s.reserve(n);while(n--){long long x;scanf("%lld",&x);if(!s.empty()&&s.back()==x)s.pop_back();else s.push_back(x);}
if(s.empty())puts("VID");else{for(auto x:s)printf("%lld ",x);puts("");}}
