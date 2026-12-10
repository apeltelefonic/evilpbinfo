#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*193);
if(t==1){puts("2\n1 5\n3\n2 3 9\n1\n4");return 0;}
for(int k=0;k<3;k++){int n=t<4?5+k:t==5&&k==1?1:100000;long long L=t<4?10:1000000000;vector<long long>a(n);for(auto&x:a)x=(long long)(r()%(2*L+1))-L;sort(a.begin(),a.end());printf("%d\n",n);for(auto x:a)printf("%lld ",x);puts("");}}
