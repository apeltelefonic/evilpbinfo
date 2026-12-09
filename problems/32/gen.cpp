#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("3 5 7 2 4 6 8 1 0");return 0;}
 int n= t==2?1:t<5?20:t<8?1000:1000000; ll x=0;
 for(int i=0;i<n;i++){ if(t==3) x=n-i; else if(t==10) x=i+1; else if(t==9) x=5; else { if(rnd(0,9)<7) x+=rnd(1,1000); else x=rnd(1,1000000); if(x>1000000000) x=rnd(1,1000);} printf("%lld ",x);} puts("0");
}
