#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){ll n;cin>>n;ll r=0,p=1;bool f=0;if(n==0){cout<<0<<"\n";return 0;}while(n){int c=n%10;if(c%2==0){r+=c*p;p*=10;f=1;}n/=10;}if(f)cout<<r<<"\n";else cout<<-1<<"\n";}
