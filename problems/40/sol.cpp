#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){ll n;cin>>n;for(ll d=2;d*d<=n;d++)if(n%d==0){int e=0;while(n%d==0){n/=d;e++;}printf("%lld %d\n",d,e);}if(n>1)printf("%lld 1\n",n);}
