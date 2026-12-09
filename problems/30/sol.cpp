#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
int main(){ll a,b,c,d;cin>>a>>b>>c>>d;if(a>b)swap(a,b);if(c>d)swap(c,d);ll l=max(a,c),h=min(b,d);if(l>h)cout<<"DISJUNCTE\n";else cout<<h-l+1<<"\n";}
