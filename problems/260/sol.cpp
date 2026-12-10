#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;long long L;scanf("%d %lld",&n,&L);std::vector<long long>w(n);for(auto&x:w)scanf("%lld",&x);std::sort(w.begin(),w.end());int i=0,j=n-1,b=0;while(i<=j){if(i<j&&w[i]+w[j]<=L)i++;j--;b++;}printf("%d\n",b);}
