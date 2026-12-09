#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(int argc,char**v){int t=atoi(v[1]);mt19937_64 r(t*7919+13);auto rnd=[&](ll a,ll b){return a+(ll)(r()%(unsigned long long)(b-a+1));};
if(t==1){puts("5\n1 2 3 4 -6");return 0;}
 int n= t==2?1:t<5?10:t<8?1000:1000000; printf("%d\n",n);
 for(int i=0;i<n;i++){ ll x= t==2?-7: t==9?1000000000: t==10?-999999999+2*rnd(0,1): rnd(-1000000000,1000000000); printf("%lld ",x);} puts("");
}
