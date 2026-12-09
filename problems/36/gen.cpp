#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("6\n7 1 5 3 6 4");return 0;}
 int n= t==2?3:t==3?2:t<6?10:t<8?1000:1000000; printf("%d\n",n);
 for(int i=0;i<n;i++){ ll x; if(t==2) x=5-(i==1?1:i==2?4:0); else if(t==3) x=i?-1000000000:1000000000; else if(t==8) x=1000000000-2LL*i; else if(t==10) x=(i==0?1000000000: i==n-1?-1000000000: rnd(-5,5)); else x=rnd(-1000000000,1000000000); printf("%lld ",x);} puts("");
}
